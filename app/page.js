"use client";

import React, { useState, useEffect, useCallback } from 'react';
import JobForm from '../components/JobForm';
import JobList from '../components/JobList';
import { loadJobs, saveJobs } from '../lib/localStorage';
import { useSession } from '@/src/components/SessionContextProvider';
import toast from 'react-hot-toast';
import { Toaster } from 'react-hot-toast';
import { supabase } from '@/src/integrations/supabase/client'; // Corrected import path

const JOB_TRACKER_KEY = 'jobTrackerItems';
const JOB_LEADS_KEY = 'jobLeadItems';

export default function Home() {
  const { session, loading } = useSession(); // Removed supabase from here as it's imported directly
  const [view, setView] = useState('tracker'); // 'tracker' or 'leads'
  const [jobTrackerItems, setJobTrackerItems] = useState([]);
  const [jobLeadItems, setJobLeadItems] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);

  const userId = session?.user?.id;

  const fetchJobs = useCallback(async () => {
    if (!userId) return;
    setDataLoading(true);
    try {
      const { data: trackerData, error: trackerError } = await supabase
        .from('job_tracker_entries')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (trackerError) throw trackerError;
      setJobTrackerItems(trackerData || []);

      const { data: leadsData, error: leadsError } = await supabase
        .from('job_lead_entries')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (leadsError) throw leadsError;
      setJobLeadItems(leadsData || []);

    } catch (error) {
      console.error('Error fetching jobs:', error.message);
      toast.error('Failed to load jobs.');
    } finally {
      setDataLoading(false);
    }
  }, [userId, supabase]);

  const migrateLocalStorageData = useCallback(async () => {
    if (!userId) return;

    const localTrackerJobs = loadJobs(JOB_TRACKER_KEY);
    const localLeadJobs = loadJobs(JOB_LEADS_KEY);

    if (localTrackerJobs.length > 0 || localLeadJobs.length > 0) {
      toast.loading('Migrating local data to Supabase...');
      try {
        if (localTrackerJobs.length > 0) {
          const trackerUpload = localTrackerJobs.map(job => ({ ...job, user_id: userId }));
          const { error } = await supabase.from('job_tracker_entries').insert(trackerUpload);
          if (error) throw error;
          saveJobs(JOB_TRACKER_KEY, []); // Clear local storage after successful upload
        }

        if (localLeadJobs.length > 0) {
          const leadUpload = localLeadJobs.map(job => ({ ...job, user_id: userId }));
          const { error } = await supabase.from('job_lead_entries').insert(leadUpload);
          if (error) throw error;
          saveJobs(JOB_LEADS_KEY, []); // Clear local storage after successful upload
        }
        toast.dismiss();
        toast.success('Local data migrated to Supabase!');
        fetchJobs(); // Re-fetch jobs to include migrated data
      } catch (error) {
        toast.dismiss();
        toast.error('Failed to migrate local data.');
        console.error('Error migrating local data:', error.message);
      }
    }
  }, [userId, supabase, fetchJobs]);

  useEffect(() => {
    if (!loading && userId) {
      migrateLocalStorageData();
      fetchJobs();
    }
  }, [loading, userId, migrateLocalStorageData, fetchJobs]);

  const addJob = async (newJob) => {
    if (!userId) {
      toast.error('Please sign in to add jobs.');
      return;
    }
    const jobWithUserId = { ...newJob, user_id: userId };
    try {
      if (view === 'tracker') {
        const { data, error } = await supabase.from('job_tracker_entries').insert(jobWithUserId).select();
        if (error) throw error;
        setJobTrackerItems((prev) => [...prev, data[0]]);
        toast.success('Job tracker entry added!');
      } else {
        const { data, error } = await supabase.from('job_lead_entries').insert(jobWithUserId).select();
        if (error) throw error;
        setJobLeadItems((prev) => [...prev, data[0]]);
        toast.success('Job lead entry added!');
      }
    } catch (error) {
      console.error('Error adding job:', error.message);
      toast.error('Failed to add job.');
    }
  };

  const deleteJob = async (id) => {
    if (!userId) {
      toast.error('Please sign in to delete jobs.');
      return;
    }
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
  };

  const updateJob = async (id, updates) => {
    if (!userId) {
      toast.error('Please sign in to update jobs.');
      return;
    }
    try {
      if (view === 'tracker') {
        const { data, error } = await supabase.from('job_tracker_entries').update(updates).eq('id', id).eq('user_id', userId).select();
        if (error) throw error;
        setJobTrackerItems((prev) =>
          prev.map((job) => (job.id === id ? { ...job, ...updates } : job))
        );
        toast.success('Job tracker entry updated!');
      } else {
        const { data, error } = await supabase.from('job_lead_entries').update(updates).eq('id', id).eq('user_id', userId).select();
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
  };

  if (loading || dataLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-black">
        <p className="text-lg text-black dark:text-zinc-50">Loading...</p>
      </div>
    );
  }

  if (!session) {
    return null; // Redirect handled by SessionContextProvider
  }

  return (
    <div className="flex min-h-screen flex-col items-center bg-zinc-50 font-sans dark:bg-black py-12 px-4 sm:px-6 lg:px-8">
      <Toaster />
      <main className="w-full max-w-4xl">
        <h1 className="text-4xl font-bold text-center text-black dark:text-zinc-50 mb-8">
          Job Application Dashboard
        </h1>

        <div className="flex justify-center gap-4 mb-8">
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

        <JobForm type={view} onSubmit={addJob} />

        <JobList
          jobs={view === 'tracker' ? jobTrackerItems : jobLeadItems}
          type={view}
          onDelete={deleteJob}
          onUpdate={updateJob}
        />
      </main>
    </div>
  );
}