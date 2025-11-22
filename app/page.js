"use client";

import React, { useState, useEffect, useCallback } from "react";
import JobForm from "../components/JobForm";
import JobList from "../components/JobList";
import { loadJobs, saveJobs } from "../lib/localStorage";
import { useSession } from "@/src/components/SessionContextProvider";
import toast from "react-hot-toast";
import { supabase } from "@/src/integrations/supabase/client";
import { Button } from "@/src/components/ui/button";

const JOB_LEADS_KEY = "jobLeadItems";

// Helper function to map React state to Supabase schema (snake_case)
const mapReactJobToSupabase = (job) => {
  if (!job) return null;
  return {
    id: job.id,
    user_id: job.user_id,
    company_name: job.company_name,
    job_position: job.job_position,
    job_application_url: job.job_application_url,
    company_url: job.company_url,
    job_isremote: job.job_isRemote, // Map React state 'job_isRemote' to Supabase 'job_isremote'
    job_hasapplied: job.job_hasApplied, // Map React state 'job_hasApplied' to Supabase 'job_hasapplied'
    job_description: job.job_description, // Include new description field
    created_at: job.created_at,
  };
};

// Helper function to map Supabase snake_case data to React camelCase state
const mapSupabaseJobToReactState = (supabaseJob) => {
  if (!supabaseJob) return null;
  return {
    ...supabaseJob,
    job_isRemote: supabaseJob.job_isremote,
    job_hasApplied: supabaseJob.job_hasapplied,
    job_description: supabaseJob.job_description || "", // Ensure job_description is an empty string if null
  };
};

export default function Home() {
  const { session, loading: sessionLoading } = useSession();
  const [jobLeadItems, setJobLeadItems] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);

  const userId = session?.user?.id;

  const fetchJobs = useCallback(async () => {
    if (!userId) {
      // If not authenticated, load from local storage
      setJobLeadItems(loadJobs(JOB_LEADS_KEY));
      setDataLoading(false);
      return;
    }

    // Authenticated user: fetch from Supabase
    setDataLoading(true);
    try {
      const { data: leadsData, error: leadsError } = await supabase
        .from("job_lead_entries")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (leadsError) throw leadsError;
      setJobLeadItems(
        leadsData ? leadsData.map(mapSupabaseJobToReactState) : []
      );
    } catch (error) {
      console.error("Error fetching jobs:", error.message);
      toast.error("Failed to load jobs.");
    } finally {
      setDataLoading(false);
    }
  }, [userId]);

  const migrateLocalStorageData = useCallback(async () => {
    if (!userId) return; // Only migrate if authenticated

    const localLeadJobs = loadJobs(JOB_LEADS_KEY);
    let migrated = false;

    if (localLeadJobs.length > 0) {
      toast.loading("Migrating local data to Supabase...");
      try {
        const leadUpload = localLeadJobs.map((job) =>
          mapReactJobToSupabase({ ...job, user_id: userId })
        );
        const { error } = await supabase
          .from("job_lead_entries")
          .insert(leadUpload);
        if (error) throw error;
        saveJobs(JOB_LEADS_KEY, []); // Clear local storage after successful upload
        migrated = true;
        toast.dismiss();
        toast.success("Local data migrated to Supabase!");
      } catch (error) {
        toast.dismiss();
        toast.error("Failed to migrate local data.");
        console.error("Error migrating local data:", error.message);
      }
    }
    // Always fetch from Supabase after potential migration or if no local data
    fetchJobs();
  }, [userId, fetchJobs]);

  useEffect(() => {
    if (!sessionLoading) {
      if (userId) {
        // Authenticated user: attempt migration then fetch from Supabase
        migrateLocalStorageData();
      } else {
        // Unauthenticated user: load from local storage
        fetchJobs(); // This will load from local storage if userId is null
      }
    }
  }, [sessionLoading, userId, migrateLocalStorageData, fetchJobs]);

  const addJob = async (newJob) => {
    if (userId) {
      // Authenticated: use Supabase
      const jobWithUserId = { ...newJob, user_id: userId };
      try {
        const supabaseJob = mapReactJobToSupabase(jobWithUserId);
        const { data, error } = await supabase
          .from("job_lead_entries")
          .insert(supabaseJob)
          .select();
        if (error) throw error;
        setJobLeadItems((prev) => [
          ...prev,
          mapSupabaseJobToReactState(data[0]),
        ]);
        toast.success("Job lead entry added!");
      } catch (error) {
        console.error("Error adding job:", error.message);
        toast.error("Failed to add job.");
      }
    } else {
      // Unauthenticated: use localStorage
      const jobToAdd = {
        ...newJob,
        id: crypto.randomUUID(),
        created_at: new Date().toISOString(),
      };
      const updatedJobs = [...jobLeadItems, jobToAdd];
      setJobLeadItems(updatedJobs);
      saveJobs(JOB_LEADS_KEY, updatedJobs);
      toast.success("Job lead entry added to local storage!");
    }
  };

  const deleteJob = async (id) => {
    if (userId) {
      // Authenticated: use Supabase
      try {
        const { error } = await supabase
          .from("job_lead_entries")
          .delete()
          .eq("id", id)
          .eq("user_id", userId);
        if (error) throw error;
        setJobLeadItems((prev) => prev.filter((job) => job.id !== id));
        toast.success("Job lead entry deleted!");
      } catch (error) {
        console.error("Error deleting job:", error.message);
        toast.error("Failed to delete job.");
      }
    } else {
      // Unauthenticated: use localStorage
      const updatedJobs = jobLeadItems.filter((job) => job.id !== id);
      setJobLeadItems(updatedJobs);
      saveJobs(JOB_LEADS_KEY, updatedJobs);
      toast.success("Job lead entry deleted from local storage!");
    }
  };

  const updateJob = async (id, updates) => {
    if (userId) {
      // Authenticated: use Supabase
      // Map updates to Supabase column names if necessary
      const mappedUpdates = {};
      for (const key in updates) {
        if (key === "job_isRemote") {
          mappedUpdates["job_isremote"] = updates[key];
        } else if (key === "job_hasApplied") {
          mappedUpdates["job_hasapplied"] = updates[key];
        } else if (key === "job_description") {
          // Handle new description field
          mappedUpdates["job_description"] = updates[key];
        } else {
          mappedUpdates[key] = updates[key];
        }
      }

      try {
        const { data, error } = await supabase
          .from("job_lead_entries")
          .update(mappedUpdates)
          .eq("id", id)
          .eq("user_id", userId)
          .select();
        if (error) throw error;
        setJobLeadItems((prev) =>
          prev.map((job) => (job.id === id ? { ...job, ...updates } : job))
        );
        toast.success("Job lead entry updated!");
      } catch (error) {
        console.error("Error updating job:", error.message);
        toast.error("Failed to update job.");
      }
    } else {
      // Unauthenticated: use localStorage
      const updatedJobs = jobLeadItems.map((job) =>
        job.id === id ? { ...job, ...updates } : job
      );
      setJobLeadItems(updatedJobs);
      saveJobs(JOB_LEADS_KEY, updatedJobs);
      toast.success("Job lead entry updated in local storage!");
    }
  };

  if (sessionLoading || dataLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-[var(--color-black-950)]">
        <p className="text-lg text-black dark:text-[var(--color-black-200)]">
          Loading...
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center bg-zinc-50 font-sans dark:bg-[var(--color-black-950)] py-12 px-4 sm:px-6 lg:px-8">
      <main className="w-full max-w-7xl mx-auto lg:flex lg:space-x-8">
        {/* Left Column: Title and Job Form */}
        <div className="lg:w-1/3 flex flex-col items-center lg:items-start mb-8 lg:mb-0 space-y-6">
          <h1 className="text-2xl font-bold text-center lg:text-left text-black dark:text-[var(--color-black-200)]">
            Job Application Dashboard
          </h1>
          {/* Removed view toggles */}
          <JobForm onSubmit={addJob} />
        </div>

        {/* Right Column: Job List */}
        <div className="lg:w-2/3 flex flex-col space-y-8">
          <JobList
            jobs={jobLeadItems}
            onDelete={deleteJob}
            onUpdate={updateJob}
          />
        </div>
      </main>
    </div>
  );
}