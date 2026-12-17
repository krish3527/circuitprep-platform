import React, { useEffect, useRef, useState } from 'react';
import {
  Archive,
  CheckCircle2,
  Copy,
  Edit3,
  MoreVertical,
  Trash2,
} from 'lucide-react';

export function QuestionActionMenu({
  question,
  onEdit,
  onDuplicate,
  onPublish,
  onUnpublish,
  onDelete,
}) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, right: 0 });
  const btnRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target) &&
        btnRef.current &&
        !btnRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };
    const handleScrollOrResize = () => setOpen(false);
    if (open) {
      document.addEventListener('mousedown', handleOutside);
      window.addEventListener('scroll', handleScrollOrResize, true);
      window.addEventListener('resize', handleScrollOrResize);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [open]);

  const toggleMenu = () => {
    if (!open && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const openUpward = spaceBelow < 210 && rect.top > 210;
      setCoords({
        top: openUpward ? Math.max(8, rect.top - 196) : rect.bottom + 6,
        right: Math.max(8, window.innerWidth - rect.right),
      });
    }
    setOpen((v) => !v);
  };

  return (
    <div className="relative inline-block text-left">
      <button
        ref={btnRef}
        type="button"
        onClick={toggleMenu}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Actions for ${question.id}`}
        className="rounded border border-[#E9E3D9] bg-white p-1.5 text-[#20262B] hover:bg-[#FAF8F4] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BE5103]"
      >
        <MoreVertical className="h-4 w-4" />
      </button>

      {open && (
        <div
          ref={menuRef}
          role="menu"
          style={{ position: 'fixed', top: `${coords.top}px`, right: `${coords.right}px` }}
          className="w-44 rounded-lg border border-[#E9E3D9] bg-white py-1 shadow-xl z-50"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onEdit(question);
            }}
            className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-[#20262B] hover:bg-[#FAF8F4]"
          >
            <Edit3 className="h-3.5 w-3.5 text-[#069494]" />
            Edit
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onDuplicate(question);
            }}
            className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-[#20262B] hover:bg-[#FAF8F4]"
          >
            <Copy className="h-3.5 w-3.5 text-[#70777D]" />
            Duplicate
          </button>

          {question.status !== 'published' ? (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onPublish(question);
              }}
              className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-[#069494] hover:bg-[#E6F4F2]"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Publish
            </button>
          ) : (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onUnpublish(question);
              }}
              className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-[#20262B] hover:bg-[#FAF8F4]"
            >
              <Archive className="h-3.5 w-3.5 text-[#70777D]" />
              Unpublish
            </button>
          )}

          <div className="my-1 border-t border-[#E9E3D9]" />

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onDelete(question);
            }}
            className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-[#B7410E] hover:bg-[#FFF4D8]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </button>
        </div>
      )}
    </div>
  );
}
