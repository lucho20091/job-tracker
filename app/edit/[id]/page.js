"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import JobForm from '@/components/JobForm';
import { useSession } from '@/src/components/SessionContextProvider';
import { supabase } from '@/src/integrations/supabase/client';
import { loadJobs, saveJobs } from '@/lib/localStorage';
import toast from 'react-hot-toast';
import { Button } from '@/src/components/ui/button'; // Import the Button component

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
    job_isremote: job.job_isRemote,
    job_hasapplied: job.job_hasApplied,
    job_description: job.job_description,
    created_at: job.created_at,
  };
};

const JOB_LEADS_KEY = 'jobLeadItems';

export default function EditJobPage({ params }) {
  // Unwrap the params Promise using React.use()
  const resolvedParams = React.use(params);
  const { id } = resolvedParams;

  const router = useRouter();
  const { session, loading: sessionLoading } = useSession();
  const [initialJobData, setInitialJobData] = useState(null);
  const [loading, setLoading] = useState(true);

  const userId = session?.user?.id;

  useEffect(() => {
    if (sessionLoading) return;

    const fetchJob = async () => {
      if (userId) {
        // Authenticated: fetch from Supabase
        try {
          const { data, error } = await supabase
            .from('job_lead_entries')
            .select('*')
            .eq('id', id)
            .eq('user_id', userId)
            .single();

          if (error) throw error;
          if (data) {
            setInitialJobData(mapSupabaseJobToReactState(data));
          } else {
            toast.error('Job entry not found or you do not have permission to edit it.');
            router.push('/');
          }
        } catch (error) {
          console.error('Error fetching job for edit:', error.message);
          toast.error('Failed to load job for editing.');
          router.push('/');
        } finally {
          setLoading(false);
        }
      } else {
        // Unauthenticated: fetch from local storage
        const localJobs = loadJobs(JOB_LEADS_KEY);
        const job = localJobs.find(job => job.id === id);
        if (job) {
          setInitialJobData(job);
        } else {
          toast.error('Job entry not found in local storage.');
          router.push('/');
        }
        setLoading(false);
      }
    };

    fetchJob();
  }, [id, userId, sessionLoading, router]);

  const handleUpdateJob = async (updatedJob) => {
    if (userId) {
      // Authenticated: update in Supabase
      const jobToUpdate = mapReactJobToSupabase({ ...updatedJob, user_id: userId });
      try {
        const { error } = await supabase
          .from('job_lead_entries')
          .update(jobToUpdate)
          .eq('id', id)
          .eq('user_id', userId);

        if (error) throw error;
        toast.success('Job lead entry updated successfully!');
        router.push('/'); // Redirect back to the main list
      } catch (error) {
        console.error('Error updating job:', error.message);
        toast.error('Failed to update job.');
      }
    } else {
      // Unauthenticated: update in local storage
      const localJobs = loadJobs(JOB_LEADS_KEY);
      const updatedJobs = localJobs.map(job =>
        job.id === id ? { ...job, ...updatedJob } : job
      );
      saveJobs(JOB_LEADS_KEY, updatedJobs);
      toast.success('Job lead entry updated in local storage!');
      router.push('/'); // Redirect back to the main list
    }
  };

  if (loading || sessionLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-[var(--color-black-950)]">
        <p className="text-lg text-black dark:text-[var(--color-black-200)]">Loading job details...</p>
      </div>
    );
  }

  if (!initialJobData) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-[var(--color-black-950)]">
        <p className="text-lg text-red-500">Error: Job data could not be loaded.</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center bg-zinc-50 font-sans dark:bg-[var(--color-black-950)] py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md flex justify-between items-center mb-8">
        <Button variant="outline" onClick={() => router.back()}>
          Go Back
        </Button>
        <h1 className="text-4xl font-bold text-center text-black dark:text-[var(--color-black-200)] flex-grow">
          Edit Job Lead
        </h1>
      </div>
      <JobForm initialData={initialJobData} onSubmit={handleUpdateJob} isEditMode={true} />
    </div>
  );
}