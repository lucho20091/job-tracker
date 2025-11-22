"use client";

import React, { useState, useEffect } from 'react';
import JobForm from '../components/JobForm';
import JobList from '../components/JobList';
import { loadJobs, saveJobs } from '../lib/localStorage';

const JOB_TRACKER_KEY = 'jobTrackerItems';
const JOB_LEADS_KEY = 'jobLeadItems';

export default function Home() {
  const [view, setView] = useState('tracker'); // 'tracker' or 'leads'
  const [jobTrackerItems, setJobTrackerItems] = useState([]);
  const [jobLeadItems, setJobLeadItems] = useState([]);

  useEffect(() => {
    setJobTrackerItems(loadJobs(JOB_TRACKER_KEY));
    setJobLeadItems(loadJobs(JOB_LEADS_KEY));
  }, []);

  useEffect(() => {
    saveJobs(JOB_TRACKER_KEY, jobTrackerItems);
  }, [jobTrackerItems]);

  useEffect(() => {
    saveJobs(JOB_LEADS_KEY, jobLeadItems);
  }, [jobLeadItems]);

  const addJob = (newJob) => {
    if (view === 'tracker') {
      setJobTrackerItems((prev) => [...prev, newJob]);
    } else {
      setJobLeadItems((prev) => [...prev, newJob]);
    }
  };

  const deleteJob = (id) => {
    if (view === 'tracker') {
      setJobTrackerItems((prev) => prev.filter((job) => job.id !== id));
    } else {
      setJobLeadItems((prev) => prev.filter((job) => job.id !== id));
    }
  };

  const updateJob = (id, updates) => {
    if (view === 'tracker') {
      setJobTrackerItems((prev) =>
        prev.map((job) => (job.id === id ? { ...job, ...updates } : job))
      );
    } else {
      setJobLeadItems((prev) =>
        prev.map((job) => (job.id === id ? { ...job, ...updates } : job))
      );
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center bg-zinc-50 font-sans dark:bg-black py-12 px-4 sm:px-6 lg:px-8">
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