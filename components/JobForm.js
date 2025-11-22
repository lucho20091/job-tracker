"use client";

import React, { useState } from 'react';

const JobForm = ({ type, onSubmit }) => {
  const isTracker = type === 'tracker';
  const [formData, setFormData] = useState({
    company_name: '',
    job_position: '',
    job_application_url: '',
    company_url: '',
    job_isRemote: true,
    ...(isTracker && {
      job_description: '',
      status_application: 'applied',
    }),
    ...(!isTracker && {
      job_hasApplied: false,
    }),
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ ...formData, id: crypto.randomUUID(), created_at: new Date().toISOString() });
    setFormData({
      company_name: '',
      job_position: '',
      job_application_url: '',
      company_url: '',
      job_isRemote: true,
      ...(isTracker && {
        job_description: '',
        status_application: 'applied',
      }),
      ...(!isTracker && {
        job_hasApplied: false,
      }),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 bg-white dark:bg-zinc-900 shadow-md rounded-lg space-y-4 w-full max-w-md mx-auto">
      <h2 className="text-2xl font-semibold text-center text-black dark:text-zinc-50 mb-6">
        Add New {isTracker ? 'Job Tracker' : 'Job Lead'}
      </h2>

      <div>
        <label htmlFor="company_name" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Company Name <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          id="company_name"
          name="company_name"
          value={formData.company_name}
          onChange={handleChange}
          required
          className="mt-1 block w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-zinc-50 dark:bg-zinc-800 text-black dark:text-zinc-50"
        />
      </div>

      <div>
        <label htmlFor="job_position" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Job Position <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          id="job_position"
          name="job_position"
          value={formData.job_position}
          onChange={handleChange}
          required
          className="mt-1 block w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-zinc-50 dark:bg-zinc-800 text-black dark:text-zinc-50"
        />
      </div>

      {isTracker && (
        <div>
          <label htmlFor="job_description" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Job Description
          </label>
          <textarea
            id="job_description"
            name="job_description"
            value={formData.job_description}
            onChange={handleChange}
            rows="3"
            className="mt-1 block w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-zinc-50 dark:bg-zinc-800 text-black dark:text-zinc-50"
          ></textarea>
        </div>
      )}

      {isTracker && (
        <div>
          <label htmlFor="status_application" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Application Status <span className="text-red-500">*</span>
          </label>
          <select
            id="status_application"
            name="status_application"
            value={formData.status_application}
            onChange={handleChange}
            required
            className="mt-1 block w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-zinc-50 dark:bg-zinc-800 text-black dark:text-zinc-50"
          >
            <option value="applied">Applied</option>
            <option value="rejected">Rejected</option>
            <option value="interview">Interview</option>
            <option value="accepted">Accepted</option>
          </select>
        </div>
      )}

      <div>
        <label htmlFor="job_application_url" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Job Application URL {isTracker && <span className="text-red-500">*</span>}
        </label>
        <input
          type="url"
          id="job_application_url"
          name="job_application_url"
          value={formData.job_application_url}
          onChange={handleChange}
          {...(isTracker && { required: true })}
          className="mt-1 block w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-zinc-50 dark:bg-zinc-800 text-black dark:text-zinc-50"
        />
      </div>

      <div>
        <label htmlFor="company_url" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Company URL
        </label>
        <input
          type="url"
          id="company_url"
          name="company_url"
          value={formData.company_url}
          onChange={handleChange}
          className="mt-1 block w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-zinc-50 dark:bg-zinc-800 text-black dark:text-zinc-50"
        />
      </div>

      <div className="flex items-center">
        <input
          type="checkbox"
          id="job_isRemote"
          name="job_isRemote"
          checked={formData.job_isRemote}
          onChange={handleChange}
          className="h-4 w-4 text-blue-600 border-zinc-300 rounded focus:ring-blue-500 dark:bg-zinc-700 dark:border-zinc-600"
        />
        <label htmlFor="job_isRemote" className="ml-2 block text-sm text-zinc-900 dark:text-zinc-50">
          Remote Job
        </label>
      </div>

      {!isTracker && (
        <div className="flex items-center">
          <input
            type="checkbox"
            id="job_hasApplied"
            name="job_hasApplied"
            checked={formData.job_hasApplied}
            onChange={handleChange}
            className="h-4 w-4 text-blue-600 border-zinc-300 rounded focus:ring-blue-500 dark:bg-zinc-700 dark:border-zinc-600"
          />
          <label htmlFor="job_hasApplied" className="ml-2 block text-sm text-zinc-900 dark:text-zinc-50">
            Has Applied
          </label>
        </div>
      )}

      <button
        type="submit"
        className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
      >
        Add {isTracker ? 'Tracker' : 'Lead'}
      </button>
    </form>
  );
};

export default JobForm;