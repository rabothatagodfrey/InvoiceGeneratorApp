import React, { useState } from "react";

const STATUSES = ["Draft", "Sent", "Paid"];

// Three made-up invoices whose status changes when pressed.
const StatusDemo = () => {
  const [jobs, setJobs] = useState([
    { name: "Kitchen tiles", status: "Paid" },
    { name: "Wedding lunch", status: "Sent" },
    { name: "Shop sign", status: "Draft" },
  ]);

  const advance = (name) =>
    setJobs((prev) =>
      prev.map((job) =>
        job.name === name
          ? {
              ...job,
              status:
                STATUSES[(STATUSES.indexOf(job.status) + 1) % STATUSES.length],
            }
          : job,
      ),
    );

  return (
    <ul className="demo-list">
      {jobs.map(({ name, status }) => (
        <li key={name}>
          <span>{name}</span>
          <button
            key={status}
            type="button"
            className={`status is-${status.toLowerCase()}`}
            aria-label={`${name}: ${status}. Change status`}
            onClick={() => advance(name)}
          >
            {status}
          </button>
        </li>
      ))}
    </ul>
  );
};

export default StatusDemo;
