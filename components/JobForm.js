"use client";

import React, { useState } from "react";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Textarea } from "@/src/components/ui/textarea";
import { Label } from "@/src/components/ui/label";
import { Checkbox } from "@/src/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/components/ui/select";
import { ChevronDown, ChevronUp } from "lucide-react"; // Import icons for the advanced button

const JobForm = ({ type, onSubmit }) => {
  const isTracker = type === "tracker";
  const [showAdvanced, setShowAdvanced] = useState(false); // New state for advanced fields
  const [formData, setFormData] = useState({
    company_name: "",
    job_position: "",
    job_application_url: "",
    company_url: "",
    job_isRemote: true,
    job_description: "", // Always include, default empty
    status_application: "applied", // Always include, default 'applied'
    job_hasApplied: false, // Always include, default false
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSelectChange = (name, value) => {
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
    });
    setFormData({
      company_name: "",
      job_position: "",
      job_application_url: "",
      company_url: "",
      job_isRemote: true,
      job_description: "",
      status_application: "applied",
      job_hasApplied: false,
    });
    setShowAdvanced(false); // Reset advanced view after submission
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="p-6 bg-white dark:bg-[var(--color-black-900)] shadow-md rounded-lg space-y-4 w-full max-w-md mx-auto border border-zinc-200 dark:border-[var(--color-black-600)]"
    >
      <h2 className="text-2xl font-semibold text-center text-black dark:text-[var(--color-black-200)] mb-6">
        Add New {isTracker ? "Job Tracker" : "Job Lead"}
      </h2>

      <div className="space-y-2">
        <Label htmlFor="company_name">
          Company Name <span className="text-red-500">*</span>
        </Label>
        <Input
          type="text"
          id="company_name"
          name="company_name"
          value={formData.company_name}
          onChange={handleChange}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="job_position">
          Job Position <span className="text-red-500">*</span>
        </Label>
        <Input
          type="text"
          id="job_position"
          name="job_position"
          value={formData.job_position}
          onChange={handleChange}
          required
        />
      </div>
      {/* Job Application URL always visible for Tracker */}
      {isTracker && (
        <div className="space-y-2">
          <Label htmlFor="job_application_url">
            Job Application URL <span className="text-red-500">*</span>
          </Label>
          <Input
            type="url"
            id="job_application_url"
            name="job_application_url"
            value={formData.job_application_url}
            onChange={handleChange}
            required
          />
        </div>
      )}
      <div className="flex items-center space-x-2">
        <Checkbox
          id="job_isRemote"
          name="job_isRemote"
          checked={formData.job_isRemote}
          onCheckedChange={(checked) =>
            handleSelectChange("job_isRemote", checked)
          }
        />
        <Label htmlFor="job_isRemote">Remote Job</Label>
      </div>

      {/* Show Advanced Button for both Tracker and Leads */}
      <Button
        type="button"
        variant="outline"
        className="w-full mt-4"
        onClick={() => setShowAdvanced(!showAdvanced)}
      >
        {showAdvanced ? (
          <>
            Hide Advanced <ChevronUp className="ml-2 h-4 w-4" />
          </>
        ) : (
          <>
            Show Advanced <ChevronDown className="ml-2 h-4 w-4" />
          </>
        )}
      </Button>

      {/* Advanced Fields for Tracker and Leads */}
      {showAdvanced && (
        <div className="space-y-4 pt-4 border-t border-zinc-200 dark:border-[var(--color-black-600)] mt-4">
          {isTracker ? (
            <>
              <div className="space-y-2">
                <Label htmlFor="job_description">Job Description</Label>
                <Textarea
                  id="job_description"
                  name="job_description"
                  value={formData.job_description}
                  onChange={handleChange}
                  rows="3"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="status_application">
                  Application Status <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={formData.status_application}
                  onValueChange={(value) =>
                    handleSelectChange("status_application", value)
                  }
                  required
                >
                  <SelectTrigger id="status_application">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="applied">Applied</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                    <SelectItem value="interview">Interview</SelectItem>
                    <SelectItem value="accepted">Accepted</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="company_url">Company URL</Label>
                <Input
                  type="url"
                  id="company_url"
                  name="company_url"
                  value={formData.company_url}
                  onChange={handleChange}
                />
              </div>
            </>
          ) : (
            <>
              {/* Advanced fields for Job Leads */}
              <div className="space-y-2">
                <Label htmlFor="job_application_url">Job Application URL</Label>
                <Input
                  type="url"
                  id="job_application_url"
                  name="job_application_url"
                  value={formData.job_application_url}
                  onChange={handleChange}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="company_url">Company URL</Label>
                <Input
                  type="url"
                  id="company_url"
                  name="company_url"
                  value={formData.company_url}
                  onChange={handleChange}
                />
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="job_hasApplied"
                  name="job_hasApplied"
                  checked={formData.job_hasApplied}
                  onCheckedChange={(checked) =>
                    handleSelectChange("job_hasApplied", checked)
                  }
                />
                <Label htmlFor="job_hasApplied">Has Applied</Label>
              </div>
            </>
          )}
        </div>
      )}

      <Button
        type="submit"
        className="w-full bg-[#8E8071] hover:bg-[#7A6F63] text-white"
      >
        Add {isTracker ? "Tracker" : "Lead"}
      </Button>
    </form>
  );
};

export default JobForm;