"use client";

import type { Job } from "@/types/job";
import { MoreHorizontal, Eye, Pencil, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import DeleteJob from "./deletejob";
import JobForm from "./jobform";

const MENU_WIDTH = 192;
const MENU_HEIGHT = 152;
const VIEWPORT_PADDING = 8;

export default function EditOptions({ job }: { job: Job }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState<{
    top: number;
    left: number;
  } | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"view" | "edit">("view");

  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (
        !menuRef.current?.contains(target) &&
        !dropdownRef.current?.contains(target)
      ) {
        setMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    function closeMenu() {
      setMenuOpen(false);
    }

    window.addEventListener("resize", closeMenu);
    window.addEventListener("scroll", closeMenu, true);

    return () => {
      window.removeEventListener("resize", closeMenu);
      window.removeEventListener("scroll", closeMenu, true);
    };
  }, [menuOpen]);

  function toggleMenu() {
    if (menuOpen) {
      setMenuOpen(false);
      return;
    }

    const trigger = triggerRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const left = Math.min(
      Math.max(rect.right - MENU_WIDTH, VIEWPORT_PADDING),
      window.innerWidth - MENU_WIDTH - VIEWPORT_PADDING
    );
    const top =
      rect.bottom + MENU_HEIGHT + VIEWPORT_PADDING > window.innerHeight
        ? Math.max(
            VIEWPORT_PADDING,
            rect.top - MENU_HEIGHT - VIEWPORT_PADDING
          )
        : rect.bottom + VIEWPORT_PADDING;

    setMenuPosition({ top, left });
    setMenuOpen(true);
  }


  function openView() {
    setFormMode("view");
    setFormOpen(true);
    setMenuOpen(false);
  }


  function openEdit() {
    setFormMode("edit");
    setFormOpen(true);
    setMenuOpen(false);
  }


  return (
    <div ref={menuRef}>
      {/* Trigger */}
      <button
        ref={triggerRef}
        onClick={toggleMenu}
        className="rounded-lg p-2 text-zinc-400 transition-all duration-200 hover:bg-white/5 hover:text-white"
      >
        <MoreHorizontal size={17} />
      </button>

      {/* Dropdown */}
      {menuOpen &&
        menuPosition &&
        createPortal(
          <div
            ref={dropdownRef}
            style={{
              position: "fixed",
              top: menuPosition.top,
              left: menuPosition.left,
              width: MENU_WIDTH,
            }}
            className="z-[1000] origin-top-right overflow-hidden rounded-2xl border border-white/10 bg-[#0F172A]/95 backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.45)] animate-in fade-in zoom-in-95 duration-150"
          >
            <button
              onClick={openView}
              className="flex w-full items-center gap-3 px-4 py-3 text-sm font-medium text-zinc-300 transition hover:bg-white/5 hover:text-white"
            >
              <Eye size={17} className="text-indigo-400" />
              View Details
            </button>
            <button
              onClick={openEdit}
              className="flex w-full items-center gap-3 border-t border-white/5 px-4 py-3 text-sm font-medium text-zinc-300 transition hover:bg-white/5 hover:text-white"
            >
              <Pencil size={17} className="text-amber-400" />
              Update
            </button>
            <button
              onClick={() => {
                setDeleteOpen(true);
                setMenuOpen(false);
              }}
              className="flex w-full items-center gap-3 border-t border-white/5 px-4 py-3 text-sm font-medium text-red-400 transition hover:bg-red-500/30 hover:text-red-300"
            >
              <Trash2 size={17} />
              Delete
            </button>
          </div>,
          document.body
        )}

      {/* View/Edit Form */}
      <JobForm
        open={formOpen}
        mode={formMode}
        job={job}
        onClose={() => setFormOpen(false)}
      />



      {/* Delete Modal */}
      <DeleteJob
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        jobId={job.id}
      />


    </div>
  );
}