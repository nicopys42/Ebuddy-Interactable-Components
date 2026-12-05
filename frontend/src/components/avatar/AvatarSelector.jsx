import React from 'react';

export default function AvatarSelector({ teacher, onChange }) {
  return (
    <label className="avatar-selector">
      <span>TEACHER</span>
      <select value={teacher} onChange={(event) => onChange(event.target.value)}>
        <option value="female">Female science teacher</option>
        <option value="male">Male science teacher</option>
      </select>
    </label>
  );
}