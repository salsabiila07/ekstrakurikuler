function getAccountsCollection() {
  const seededDefaults = defaultAccounts.map(({ password, ...account }) => ({
    ...account,
    passwordHash: hashPassword(password),
  }));
  const current = loadCollection('accounts', seededDefaults);

  if (process.env.DEMO_AUTH === 'true') {
    for (const demo of defaultAccounts) {
      const exists = current.some(
        (acc) => acc.username === demo.username || acc.email === demo.email
      );
      if (!exists) {
        const { password, ...safeDemo } = demo;
        current.push({ ...safeDemo, passwordHash: hashPassword(password) });
      }
    }
  }
  return current;
}