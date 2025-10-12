export default [
  {
    method: "POST",
    path: "/auth",
    handler: "googleController.auth",
    config: {
      auth: false,
    },
  },
];
