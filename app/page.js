"use client";

import React, { useState, useEffect, useCallback } from 'react';
import JobForm from '../components/JobForm';
import JobList from '../components/JobList';
import { loadJobs, saveJobs } from '../lib/localStorage';
import { useSession } from '@/src/components/SessionContextProvider';
import toast from 'react-hot-toast';
import { Toaster } from 'react-hot-toast';
import { supabase } from '@/src/integrations/supabase/client';

const JOB_TRACKER_KEY = 'jobTrackerItems';
const JOB_LEADS_KEY = 'jobLeadItems';

// Helper function to filter job data based on type and map to Supabase schema
const filterJobDataForSupabase = (job, type) => {
  const commonMapping = {
    id: 'id',
    user_id: 'user_id',
    company_name: 'company_name',
    job_position: 'job_position',
    job_application_url: 'job_application_url',
    company_url: 'company_url',
    job_isremote: 'job_isRemote', // Map React state 'job_isRemote' to Supabase 'job_isremote'
    created_at: 'created_at',
  };

  let filteredJob = {};

  if (type === 'tracker') {
    const trackerMapping = {
      ...commonMapping,
      job_description: 'job_description',
      status_application: 'status_application',
    };
    for (const dbField in trackerMapping) {
      const reactField = trackerMapping[dbField];
      if (job[reactField] !== undefined) {
        filteredJob[dbField] = job[reactField];
      }
    }
  } else if (type === 'leads') {
    const leadMapping = {
      ...commonMapping,
      job_hasapplied: 'job_hasApplied', // Map React state 'job_hasApplied' to Supabase 'job_hasapplied'
    };
    for (const dbField in leadMapping) {
      const reactField = leadMapping[dbField];
      if (job[reactField] !== undefined) {
        filteredJob[dbField] = job[reactField];
      }
    }
  }
  return filteredJob;
};

// New helper function to map Supabase snake_case data to React camelCase state
const mapSupabaseJobToReactState = (supabaseJob) => {
  if (!supabaseJob) return null;
  return {
    ...supabaseJob,
    job_isRemote: supabaseJob.job_isremote,
    job_hasApplied: supabaseJob.job_hasapplied,
    // These might already match, but being explicit for consistency
    job_description: supabaseJob.job_description,
    status_application: supabaseJob.status_application,
  };
};

export default function Home() {
  const { session, loading: sessionLoading } = useSession();
  const [view, setView] = useState('tracker'); // 'tracker' or 'leads'
  const [jobTrackerItems, setJobTrackerItems] = useState([]);
  const [jobLeadItems, setJobLeadItems] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);

  const userId = session?.user?.id;

  const fetchJobs = useCallback(async () => {
    if (!userId) {
      // If not authenticated, load from local storage
      setJobTrackerItems(loadJobs(JOB_TRACKER_KEY));
      setJobLeadItems(loadJobs(JOB_LEADS_KEY));
      setDataLoading(false);
      return;
    }

    // Authenticated user: fetch from Supabase
    setDataLoading(true);
    try {
      const { data: trackerData, error: trackerError } = await supabase
        .from('job_tracker_entries')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (trackerError) throw trackerError;
      setJobTrackerItems(trackerData ? trackerData.map(mapSupabaseJobToReactState) : []);

      const { data: leadsData, error: leadsError } = await supabase
        .from('job_lead_entries')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (leadsError) throw leadsError;
      setJobLeadItems(leadsData ? leadsData.map(mapSupabaseJobToReactState) : []);

    } catch (error) {
      console.error('Error fetching jobs:', error.message);
      toast.error('Failed to load jobs.');
    } finally {
      setDataLoading(false);
    }
  }, [userId]);

  const migrateLocalStorageData = useCallback(async () => {
    if (!userId) return; // Only migrate if authenticated

    const localTrackerJobs = loadJobs(JOB_TRACKER_KEY);
    const localLeadJobs = loadJobs(JOB_LEADS_KEY);
    let migrated = false;

    if (localTrackerJobs.length > 0 || localLeadJobs.length > 0) {
      toast.loading('Migrating local data to Supabase...');
      try {
        if (localTrackerJobs.length > 0) {
          const trackerUpload = localTrackerJobs.map(job => filterJobDataForSupabase({ ...job, user_id: userId }, 'tracker'));
          const { error } = await supabase.from('job_tracker_entries').insert(trackerUpload);
          if (error) throw error;
          saveJobs(JOB_TRACKER_KEY, []); // Clear local storage after successful upload
          migrated = true;
        }

        if (localLeadJobs.length > 0) {
          const leadUpload = localLeadJobs.map(job => filterJobDataForSupabase({ ...job, user_id: userId }, 'leads'));
          const { error } = await supabase.from('job_lead_entries').insert(leadUpload);
          if (error) throw error;
          saveJobs(JOB_LEADS_KEY, []); // Clear local storage after successful upload
          migrated = true;
        }
        toast.dismiss();
        if (migrated) {
          toast.success('Local data migrated to Supabase!');
        }
      } catch (error) {
        toast.dismiss();
        toast.error('Failed to migrate local data.');
        console.error('Error migrating local data:', error.message);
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
        if (view === 'tracker') {
          const filteredJob = filterJobDataForSupabase(jobWithUserId, 'tracker');
          const { data, error } = await supabase.from('job_tracker_entries').insert(filteredJob).select();
          if (error) throw error;
          setJobTrackerItems((prev) => [...prev, mapSupabaseJobToReactState(data[0])]); // Map new data
          toast.success('Job tracker entry added!');
        } else {
          const filteredJob = filterJobDataForSupabase(jobWithUserId, 'leads');
          const { data, error } = await supabase.from('job_lead_entries').insert(filteredJob).select();
          if (error) throw error;
          setJobLeadItems((prev) => [...prev, mapSupabaseJobToReactState(data[0])]); // Map new data
          toast.success('Job lead entry added!');
        }
      } catch (error) {
        console.error('Error adding job:', error.message);
        toast.error('Failed to add job.');
      }
    } else {
      // Unauthenticated: use localStorage
      const jobToAdd = { ...newJob, id: crypto.randomUUID(), created_at: new Date().toISOString() };
      if (view === 'tracker') {
        const updatedJobs = [...jobTrackerItems, jobToAdd];
        setJobTrackerItems(updatedJobs);
        saveJobs(JOB_TRACKER_KEY, updatedJobs);
        toast.success('Job tracker entry added to local storage!');
      } else {
        const updatedJobs = [...jobLeadItems, jobToAdd];
        setJobLeadItems(updatedJobs);
        saveJobs(JOB_LEADS_KEY, updatedJobs);
        toast.success('Job lead entry added to local storage!');
      }
    }
  };

  const deleteJob = async (id) => {
    if (userId) {
      // Authenticated: use Supabase
      try {
        if (view === 'tracker') {
          const { error } = await supabase.from('job_tracker_entries').delete().eq('id', id).eq('user_id', userId);
          if (error) throw error;
          setJobTrackerItems((prev) => prev.filter((job) => job.id !== id));
          toast.success('Job tracker entry deleted!');
        } else {
          const { error } = await supabase.from('job_lead_entries').delete().eq('id', id).eq('user_id', userId);
          if (error) throw error;
          setJobLeadItems((prev) => prev.filter((job) => job.id !== id));
          toast.success('Job lead entry deleted!');
        }
      } catch (error) {
        console.error('Error deleting job:', error.message);
        toast.error('Failed to delete job.');
      }
    } else {
      // Unauthenticated: use localStorage
      if (view === 'tracker') {
        const updatedJobs = jobTrackerItems.filter((job) => job.id !== id);
        setJobTrackerItems(updatedJobs);
        saveJobs(JOB_TRACKER_KEY, updatedJobs);
        toast.success('Job tracker entry deleted from local storage!');
      } else {
        const updatedJobs = jobLeadItems.filter((job) => job.id !== id);
        setJobLeadItems(updatedJobs);
        saveJobs(JOB_LEADS_KEY, updatedJobs);
        toast.success('Job lead entry deleted from local storage!');
      }
    }
  };

  const updateJob = async (id, updates) => {
    if (userId) {
      // Authenticated: use Supabase
      // Map updates to Supabase column names if necessary
      const mappedUpdates = {};
      for (const key in updates) {
        if (key === 'job_isRemote') {
          mappedUpdates['job_isremote'] = updates[key];
        } else if (key === 'job_hasApplied') {
          mappedUpdates['job_hasapplied'] = updates[key];
        } else {
          mappedUpdates[key] = updates[key];
        }
      }

      try {
        if (view === 'tracker') {
          const { data, error } = await supabase.from('job_tracker_entries').update(mappedUpdates).eq('id', id).eq('user_id', userId).select();
          if (error) throw error;
          setJobTrackerItems((prev) =>
            prev.map((job) => (job.id === id ? { ...job, ...updates } : job))
          );
          toast.success('Job tracker entry updated!');
        } else {
          const { data, error } = await supabase.from('job_lead_entries').update(mappedUpdates).eq('id', id).eq('user_id', userId).select();
          if (error) throw error;
          setJobLeadItems((prev) =>
            prev.map((job) => (job.id === id ? { ...job, ...updates } : job))
          );
          toast.success('Job lead entry updated!');
        }
      } catch (error) {
        console.error('Error updating job:', error.message);
        toast.error('Failed to update job.');
      }
    } else {
      // Unauthenticated: use localStorage
      if (view === 'tracker') {
        const updatedJobs = jobTrackerItems.map((job) => (job.id === id ? { ...job, ...updates } : job));
        setJobTrackerItems(updatedJobs);
        saveJobs(JOB_TRACKER_KEY, updatedJobs);
        toast.success('Job tracker entry updated in local storage!');
      } else {
        const updatedJobs = jobLeadItems.map((job) => (job.id === id ? { ...job, ...updates } : job));
        setJobLeadItems(updatedJobs);
        saveJobs(JOB_LEADS_KEY, updatedJobs);
        toast.success('Job lead entry updated in local storage!');
      }
    }
  };

  if (sessionLoading || dataLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-black">
        <p className="text-lg text-black dark:text-zinc-50">Loading...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center bg-zinc-50 font-sans dark:bg-black py-12 px-4 sm:px-6 lg:px-8">
      <Toaster />
      <main className="w-full max-w-7xl mx-auto lg:flex lg:space-x-8">
        {/* Left Column: Title, View Toggles, and Job Form */}
        <div className="lg:w-1/3 flex flex-col items-center lg:items-start mb-8 lg:mb-0 space-y-8"> {/* Added space-y-8 for vertical spacing */}
          <h1 className="text-4xl font-bold text-center lg:text-left text-black dark:text-zinc-50">
            Job Application Dashboard
          </h1>

          <div className="flex justify-center lg:justify-start gap-4 w-full">
            <button
              onClick={() => setView('tracker')}
              className={`px-6 py-3 rounded-full text-lg font-medium transition-colors ${
                view === 'tracker'
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-zinc-200 text-zinc-800 hover:bg-zinc-300 dark:bg-zinc-700 dark:text-zinc-50 dark:hover:bg-zinc-600'
              }`}
            >
              Job Tracker
            </button>
            <button
              onClick={() => setView('leads')}
              className={`px-6 py-3 rounded-full text-lg font-medium transition-colors ${
                view === 'leads'
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-zinc-200 text-zinc-800 hover:bg-zinc-300 dark:bg-zinc-700 dark:text-zinc-50 dark:hover:bg-zinc-600'
              }`}
            >
              Job Leads
            </button>
          </div>
          <JobForm type={view} onSubmit={addJob} /> {/* Moved JobForm here */}
        </div>

        {/* Right Column: Job List */}
        <div className="lg:w-2/3 flex flex-col space-y-8">
          <JobList
            jobs={view === 'tracker' ? jobTrackerItems : jobLeadItems}
            type={view}
            onDelete={deleteJob}
            onUpdate={updateJob}
          />
        </div>
      </main>
    </div>
  );
}