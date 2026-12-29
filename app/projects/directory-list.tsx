"use client";

import { Children, useState, type ReactNode } from "react";

export function DirectoryList({ children }: { children: ReactNode }) {
  const [preview, setPreview] = useState(0);
  return (
    <ul>
      {Children.map(children, (row, index) => (
        <li
          data-preview={preview === index}
          onPointerEnter={() => setPreview(index)}
          onFocus={() => setPreview(index)}
        >
          {row}
        </li>
      ))}
    </ul>
  );
}
