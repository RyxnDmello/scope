"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { Pencil, Plus, Trash2, Folder } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";

import useProjectAction from "@hooks/projects/useProjectAction";
import { cn } from "@/lib/utils";

import {
  Dialog,
  DialogHeading,
  DialogField,
  DialogFooter,
  DialogContent,
  DialogTrigger,
} from "@components/ui/dialog";

import {
  createProjectSchema,
  type ProjectDto,
} from "@validators/project.validator";

interface ProjectFormProps {
  project?: ProjectDto;
  triggerVariant?: "button" | "tile" | "labeled";
}

export function ProjectForm({
  project,
  triggerVariant = "button",
}: ProjectFormProps) {
  const [open, setOpen] = useState(false);

  const action = useProjectAction(() => setOpen(false));

  const form = useForm<
    z.input<typeof createProjectSchema>,
    unknown,
    z.output<typeof createProjectSchema>
  >({
    mode: "onChange",
    reValidateMode: "onChange",
    criteriaMode: "firstError",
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
          className={cn(
            project && triggerVariant !== "labeled"
              ? "icon-button"
              : "button-secondary",
            !project && triggerVariant === "tile" && "action-tile",
          )}
          aria-label={project ? "Edit " + project.name : undefined}
        >
          {project ? (
            <>
              <Pencil aria-hidden="true" className="size-4" />
              {triggerVariant === "labeled" && "Edit Project"}
            </>
          ) : (
            <>
              {triggerVariant === "tile" ? (
                <span className="action-icon">
                  <Folder aria-hidden="true" />
                </span>
              ) : (
                <Plus aria-hidden="true" className="size-4" />
              )}
              <span>
                <span className="block">
                  {triggerVariant === "tile" ? "Create Project" : "New project"}
                </span>
                {triggerVariant === "tile" && (
                  <span className="action-description">
                    Organize files into a project for deeper analysis.
                  </span>
                )}
              </span>
              {triggerVariant === "tile" && (
                <Plus aria-hidden="true" className="tile-plus" />
              )}
            </>
          )}
        </button>
      </DialogTrigger>

      <DialogContent
        theme={project ? "edit" : "create"}
        busy={action.isPending}
      >
        <DialogHeading
          icon={project ? Pencil : Folder}
          description="A private collection of up to 20 directly uploaded documents. Duplicate project names are allowed."
        >
          {project ? "Edit project" : "Create project"}
        </DialogHeading>
        <form onSubmit={submit} className="dialog-form" noValidate>
          <fieldset disabled={action.isPending} className="dialog-fields">
            <DialogField
              id="project-name"
              label="Project name"
              error={form.formState.errors.name?.message}
            >
              <input
                id="project-name"
                placeholder="e.g., Company policies"
                aria-required="true"
                {...form.register("name")}
                aria-invalid={!!form.formState.errors.name}
                aria-describedby="project-name-error"
              />
            </DialogField>
            <DialogField
              id="project-description"
              label="Description (optional)"
              error={form.formState.errors.description?.message}
            >
              <textarea
                id="project-description"
                rows={3}
                placeholder="e.g., HR, compliance and operational policies"
                {...form.register("description")}
                aria-invalid={!!form.formState.errors.description}
                aria-describedby="project-description-error"
              />
            </DialogField>
          </fieldset>
          {action.error && (
            <p role="alert" className="dialog-operation-error">
              {action.error.message} Refresh metadata before trying again.
            </p>
          )}
          <DialogFooter>
            <button
              type="button"
              className="dialog-cancel"
              disabled={action.isPending}
              onClick={() => setOpen(false)}
            >
              Cancel
            </button>
            <button className="dialog-primary" disabled={action.isPending}>
              {project ? (
                <Pencil aria-hidden="true" />
              ) : (
                <Plus aria-hidden="true" />
              )}
              {action.isPending
                ? project
                  ? "Saving changes…"
                  : "Creating project…"
                : project
                  ? "Save project"
                  : "Create project"}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface DeleteProjectProps {
  project: ProjectDto;
  total?: number;
  onDeleted?: () => void;
  labeled?: boolean;
}

export function DeleteProject({
  project,
  total,
  onDeleted,
  labeled = false,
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
          className={labeled ? "button-secondary" : "icon-button"}
          aria-label={"Delete project " + project.name}
          disabled={total !== undefined && total > 0}
          title={
            total
              ? "Delete every member first, including unavailable documents."
              : "Delete empty project"
          }
        >
          <Trash2 aria-hidden="true" className="size-4" />
          {labeled && "Delete Project"}
        </button>
      </DialogTrigger>

      <DialogContent theme="delete" size="confirmation" busy={action.isPending}>
        <DialogHeading
          icon={Trash2}
          description="Only an empty project can be deleted. No files are moved or deleted by this action."
        >
          Delete empty project
        </DialogHeading>
        <p className="dialog-warning">
          Permanently delete <strong>{project.name}</strong>? This cannot be
          undone.
        </p>
        {action.error && (
          <p role="alert" className="dialog-operation-error">
            {action.error.message} Refresh the project to inspect its members.
          </p>
        )}
        <DialogFooter>
          <button
            type="button"
            className="dialog-cancel"
            disabled={action.isPending}
            onClick={() => setOpen(false)}
          >
            Cancel
          </button>
          <button
            className="dialog-primary"
            disabled={action.isPending}
            onClick={() => {
              void action
                .mutateAsync({ kind: "remove", id: project.id })
                .catch(() => {});
            }}
          >
            <Trash2 aria-hidden="true" />
            {action.isPending ? "Deleting project…" : "Delete project"}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
