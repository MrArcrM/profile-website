"use client";
import { useRef } from "react";
export default function ProjectButton({
  name,
  description,
}: {
  name: string;
  description: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        className="project-button"
        aria-label={"查看项目：" + name}
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        查看项目
      </button>
      <dialog
        aria-label={name}
        ref={dialog}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <article>
          <h3>{name}</h3>
          <p>{description}</p>
          <button
            className="project-button"
            onClick={() => dialog.current?.close()}
          >
            关闭
          </button>
        </article>
      </dialog>
    </>
  );
}
