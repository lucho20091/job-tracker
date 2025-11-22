"use client";

import React from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/src/components/ui/card";
import { Button } from "@/src/components/ui/button";
import { Label } from "@/src/components/ui/label";
import { Checkbox } from "@/src/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/components/ui/select";

const JobList = ({ jobs, type, onDelete, onUpdate }) => {
  const isTracker = type === "tracker";

  if (!jobs || jobs.length === 0) {
    return (
      <p className="text-center text-zinc-600 dark:text-[var(--color-black-200)] mt-8">
        No {isTracker ? "job tracker" : "job lead"} entries yet. Add one above!
      </p>
    );
  }

  return (
    <div className="mt-8 w-full max-w-3xl mx-auto">
      <h2 className="text-2xl font-semibold text-center text-black dark:text-[var(--color-black-200)] mb-6">
        {isTracker ? "Job Tracker Entries" : "Job Lead Entries"}
      </h2>
      <div className="space-y-4">
        {jobs.map((job) => (
          <Card
            key={job.id}
            className="border-zinc-200 dark:border-[var(--color-black-600)]"
          >
            <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
              <div className="space-y-1">
                <CardTitle className="text-lg">
                  {job.job_position} at {job.company_name}
                </CardTitle>
                <CardDescription className="text-sm">
                  {job.job_isRemote ? "Remote" : "On-site"} | Added:{" "}
                  {new Date(job.created_at).toLocaleDateString()}
                </CardDescription>
              </div>
              <Button
                variant="destructive"
                className="bg-red-900"
                size="sm"
                onClick={() => onDelete(job.id)}
              >
                Delete
              </Button>
            </CardHeader>
            <CardContent className="pt-2">
              {job.job_description && (
                <p className="text-zinc-700 dark:text-[var(--color-black-200)] text-sm mb-2">
                  <span className="font-semibold">Description:</span>{" "}
                  {job.job_description}
                </p>
              )}

              {isTracker && (
                <div className="mb-2 space-y-1">
                  <Label htmlFor={`status-${job.id}`}>Status:</Label>
                  <Select
                    value={job.status_application}
                    onValueChange={(value) =>
                      onUpdate(job.id, { status_application: value })
                    }
                  >
                    <SelectTrigger
                      id={`status-${job.id}`}
                      className="w-[180px] bg-white dark:bg-[var(--color-black-700)] text-zinc-900 dark:text-[var(--color-black-200)] border-zinc-300 dark:border-[var(--color-black-600)]"
                    >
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
              )}

              {!isTracker && (
                <div className="flex items-center space-x-2 mb-2">
                  <Checkbox
                    id={`hasApplied-${job.id}`}
                    checked={job.job_hasApplied ?? false}
                    onCheckedChange={(checked) =>
                      onUpdate(job.id, { job_hasApplied: checked })
                    }
                  />
                  <Label htmlFor={`hasApplied-${job.id}`}>Applied</Label>
                </div>
              )}
            </CardContent>
            <CardFooter className="flex flex-wrap gap-2 pt-0">
              {job.job_application_url && (
                <Button variant="link" asChild>
                  <a
                    href={job.job_application_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Application Link
                  </a>
                </Button>
              )}
              {job.company_url && (
                <Button variant="link" asChild>
                  <a
                    href={job.company_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Company Website
                  </a>
                </Button>
              )}
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default JobList;
