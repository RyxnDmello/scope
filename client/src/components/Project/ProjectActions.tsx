"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";

import useProjectAction from "@hooks/projects/useProjectAction";

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogTrigger,
  DialogDescription,
} from "@components/ui/dialog";

import {
  createProjectSchema,
  type ProjectDto,
} from "@validators/project.validator";

interface ProjectFormProps {
  project?: ProjectDto;
}

export function ProjectForm({ project }: ProjectFormProps) {
  const [open, setOpen] = useState(false);

  const action = useProjectAction(() => setOpen(false));

  const form = useForm<
    z.input<typeof createProjectSchema>,
    unknown,
    z.output<typeof createProjectSchema>
  >({
    resolver: zodResolver(createProjectSchema),
    defaultValues: {
      name: project?.name ?? "",
      description: project?.description ?? "",
    },
  });

  const submit = form.handleSubmit(async (input) => {
    await action
      .mutateAsync(
        project
          ? { kind: "update", id: project.id, input }
          : { kind: "create", input },
      )
      .catch(() => {});
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!action.isPending) {
          setOpen(next);

          if (next) {
            action.reset();
            form.reset({
              name: project?.name ?? "",
              description: project?.description ?? "",
            });
          }
        }
      }}
    >
      <DialogTrigger asChild>
        <button
          className={project ? "icon-button" : "button-secondary"}
          aria-label={project ? "Edit " + project.name : undefined}
        >
          {project ? (
            <Pencil aria-hidden="true" className="size-4" />
          ) : (
            <>
              <Plus aria-hidden="true" className="size-4" />
              New project
            </>
          )}
        </button>
      </DialogTrigger>

      <DialogContent>
        <DialogTitle>{project ? "Edit project" : "Create project"}</DialogTitle>

        <DialogDescription>
          A private collection of up to 20 directly uploaded documents.
          Duplicate project names are allowed.
        </DialogDescription>

        <form onSubmit={submit} className="space-y-5" noValidate>
          <fieldset disabled={action.isPending} className="space-y-5">
            <div>
              <label htmlFor="project-name">Project name</label>

              <input
                id="project-name"
                maxLength={255}
                {...form.register("name")}
                aria-invalid={!!form.formState.errors.name}
                aria-describedby="project-name-error"
              />

              <p
                id="project-name-error"
                className="field-error"
                role={form.formState.errors.name ? "alert" : undefined}
              >
                {form.formState.errors.name?.message}
              </p>
            </div>

            <div>
              <label htmlFor="project-description">Description</label>

              <textarea
                id="project-description"
                maxLength={1000}
                rows={3}
                {...form.register("description")}
                aria-invalid={!!form.formState.errors.description}
                aria-describedby="project-description-error"
              />

              <p
                id="project-description-error"
                className="field-error"
                role={form.formState.errors.description ? "alert" : undefined}
              >
                {form.formState.errors.description?.message}
              </p>
            </div>
          </fieldset>

          {action.error && (
            <p role="alert" className="field-error">
              {action.error.message} Refresh metadata before trying again.
            </p>
          )}

          <button className="button w-full" disabled={action.isPending}>
            {action.isPending
              ? "Saving…"
              : project
                ? "Save project"
                : "Create project"}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface DeleteProjectProps {
  project: ProjectDto;
  total?: number;
  onDeleted?: () => void;
}

export function DeleteProject({
  project,
  total,
  onDeleted,
}: DeleteProjectProps) {
  const [open, setOpen] = useState(false);

  const action = useProjectAction(() => {
    setOpen(false);
    onDeleted?.();
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!action.isPending) {
          setOpen(next);

          if (next) {
            action.reset();
          }
        }
      }}
    >
      <DialogTrigger asChild>
        <button
          className="icon-button"
          aria-label={"Delete project " + project.name}
          disabled={total !== undefined && total > 0}
          title={
            total
              ? "Delete every member first, including unavailable documents."
              : "Delete empty project"
          }
        >
          <Trash2 aria-hidden="true" className="size-4" />
        </button>
      </DialogTrigger>

      <DialogContent>
        <DialogTitle>Delete empty project</DialogTitle>

        <DialogDescription>
          Only an empty project can be deleted. No files are moved or deleted by
          this action.
        </DialogDescription>

        <p className="wrap-break-word text-sm">
          Permanently delete {project.name}?
        </p>

        {action.error && (
          <p role="alert" className="field-error">
            {action.error.message} Refresh the project to inspect its members.
          </p>
        )}

        <div className="flex justify-end gap-3">
          <button
            className="button-secondary"
            disabled={action.isPending}
            onClick={() => setOpen(false)}
          >
            Cancel
          </button>

          <button
            className="button-danger"
            disabled={action.isPending}
            onClick={() => {
              void action
                .mutateAsync({ kind: "remove", id: project.id })
                .catch(() => {});
            }}
          >
            {action.isPending ? "Deleting…" : "Delete project"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
