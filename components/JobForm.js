"use client";

import React, { useState, useEffect } from "react";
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
import { ChevronDown, ChevronUp } from "lucide-react";

const JobForm = ({ onSubmit, initialData = {}, isEditMode = false }) => {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [formData, setFormData] = useState({
    company_name: "",
    job_position: "",
    job_application_url: "",
    company_url: "",
    job_isRemote: true,
    job_description: "",
    job_hasApplied: false,
    ...initialData, // Pre-populate with initialData if provided
  });

  // Update form data if initialData changes (e.g., when navigating to edit page)
  useEffect(() => {
    if (initialData) {
      setFormData((prevData) => ({
        ...prevData,
        ...initialData,
      }));
    }
  }, [initialData]);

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
    if (isEditMode) {
      // In edit mode, pass the current form data (which includes the ID from initialData)
      onSubmit(formData);
    } else {
      // In add mode, generate new ID and created_at
      onSubmit({
        ...formData,
        id: crypto.randomUUID(),
        created_at: new Date().toISOString(),
      });
      // Reset form only after adding a new job
      setFormData({
        company_name: "",
        job_position: "",
        job_application_url: "",
        company_url: "",
        job_isRemote: true,
        job_description: "",
        job_hasApplied: false,
      });
      setShowAdvanced(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="p-6 bg-white dark:bg-[var(--color-black-900)] shadow-md rounded-lg space-y-4 w-full max-w-md mx-auto border border-zinc-200 dark:border-[var(--color-black-600)]"
    >
      <h2 className="text-2xl font-semibold text-center text-black dark:text-[var(--color-black-200)] mb-6">
        {isEditMode ? "Edit Job Lead" : "Add New Job Lead"}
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

      {showAdvanced && (
        <div className="space-y-4 pt-4 border-t border-zinc-200 dark:border-[var(--color-black-600)] mt-4">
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
        </div>
      )}

      <Button
        type="submit"
        className="w-full bg-[#8E8071] hover:bg-[#7A6F63] text-white"
      >
        {isEditMode ? "Update Lead" : "Add Lead"}
      </Button>
    </form>
  );
};

export default JobForm;