// Fail tests on unhandled rejections (optional but useful)
process.on('unhandledRejection', (err) => {
    console.error('UnhandledRejection in test:', err);
    process.exit(1);
  });