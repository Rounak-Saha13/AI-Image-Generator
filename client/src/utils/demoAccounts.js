const demoAccounts =
  process.env.NODE_ENV === "development"
    ? [
        {
          role: "admin",
          label: "Admin demo",
          title: "Admin demo",
          email: "admin@example.com",
          password: "AdminDemo123!",
        },
        {
          role: "user",
          label: "Editor demo",
          email: "editor@example.com",
          password: "EditorDemo123!",
        },
      ]
    : [];

export default demoAccounts;
