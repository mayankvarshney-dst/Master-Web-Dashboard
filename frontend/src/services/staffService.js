const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_URL}/api/staff${endpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    const error = new Error(
      data.message || "Something went wrong."
    );

    error.status = response.status;
    throw error;
  }

  return data;
}

const staffService = {
  getStaff() {
    return request("/");
  },

  createStaff(payload) {
    return request("/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  updateDepartment(id, department_id) {
    return request(`/${id}/department`, {
      method: "PATCH",
      body: JSON.stringify({ department_id }),
    });
  },

  updateStatus(id, is_active) {
    return request(`/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ is_active }),
    });
  },
};

export default staffService;