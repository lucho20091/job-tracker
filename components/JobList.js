"use client";

import React from 'react';

const JobList = ({ jobs, type, onDelete, onUpdate }) => {
  const isTracker = type === 'tracker';

  if (!jobs || jobs.length === 0) {
    return (
      <p className="text-center text-zinc-600 dark:text-zinc-400 mt-8">
        No {isTracker ? 'job tracker' : 'job lead'} entries yet. Add one above!
      </p>
    );
  }

  return (
    <div className="mt-8 w-full max-w-3xl mx-auto">
      <h2 className="text-2xl font-semibold text-center text-black dark:text-zinc-50 mb-6">
        {isTracker ? 'Job Tracker Entries' : 'Job Lead Entries'}
      </h2>
      <div className="space-y-4">
        {jobs.map((job) => (
          <div key={job.id} className="p-4 bg-white dark:bg-zinc-900 shadow-md rounded-lg border border-zinc-200 dark:border-zinc-700">
            <div className="flex justify-between items-start mb-2">
              <div>
                <h3 className="text-lg font-bold text-black dark:text-zinc-50">{job.job_position} at {job.company_name}</h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  {job.job_isRemote ? 'Remote' : 'On-site'} | Added: {new Date(job.created_at).toLocaleDateString()}
                </p>
              </div>
              <button
                onClick={() => onDelete(job.id)}
                className="text-red-500 hover:text-red-700 text-sm font-medium"
              >
                Delete
              </button>
            </div>

            {job.job_description && (
              <p className="text-zinc-700 dark:text-zinc-300 text-sm mb-2">
                <span className="font-semibold">Description:</span> {job.job_description}
              </p>
            )}

            {isTracker && (
              <div className="mb-2">
                <label htmlFor={`status-${job.id}`} className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  Status:
                </label>
                <select
                  id={`status-${job.id}`}
                  value={job.status_application}
                  onChange={(e) => onUpdate(job.id, { status_application: e.target.value })}
                  className="mt-1 block w-full max-w-xs px-2 py-1 border border-zinc-300 dark:border-zinc-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-zinc-50 dark:bg-zinc-800 text-black dark:text-zinc-50"
                >
                  <option value="applied">Applied</option>
                  <option value="rejected">Rejected</option>
                  <option value="interview">Interview</option>
                  <option value="accepted">Accepted</option>
                </select>
              </div>
            )}

            {!isTracker && (
              <div className="flex items-center mb-2">
                <input
                  type="checkbox"
                  id={`hasApplied-${job.id}`}
                  checked={job.job_hasApplied ?? false} {/* Added ?? false to ensure it's always a boolean */}
                  onChange={(e) => onUpdate(job.id, { job_hasApplied: e.target.checked })}
                  className="h-4 w-4 text-blue-600 border-zinc-300 rounded focus:ring-blue-500 dark:bg-zinc-700 dark:border-zinc-600"
                />
                <label htmlFor={`hasApplied-${job.id}`} className="ml-2 block text-sm text-zinc-900 dark:text-zinc-50">
                  Applied
                </label>
              </div>
            )}

            <div className="flex flex-wrap gap-2 mt-2">
              {job.job_application_url && (
                <a
                  href={job.job_application_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline text-sm"
                >
                  Application Link
                </a>
              )}
              {job.company_url && (
                <a
                  href={job.company_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline text-sm"
                >
                  Company Website
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default JobList;