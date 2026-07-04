const SENSITIVE_PERMISSIONS = ['camera', 'location', 'microphone'];

const calculateRisk = (permissions) => {
  const sensitiveGranted = permissions.filter((p) =>
    SENSITIVE_PERMISSIONS.includes(p)
  );

  if (
    sensitiveGranted.includes('camera') &&
    sensitiveGranted.includes('location') &&
    sensitiveGranted.includes('microphone')
  ) {
    return 'high';
  }

  if (sensitiveGranted.length >= 2) {
    return 'medium';
  }

  return 'low';
};

module.exports = { calculateRisk };
