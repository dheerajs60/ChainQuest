const rolePermissions = {
  'PM': ['economy', 'market', 'city', 'projects', 'diplomacy', 'research', 'cabinet'],
  'FINANCE_MINISTER': ['economy', 'market'],
  'INFRASTRUCTURE_MINISTER': ['city', 'projects'],
  'FOREIGN_MINISTER': ['diplomacy'],
  'RESEARCH_MINISTER': ['research'],
  'ENERGY_MINISTER': ['city', 'economy'],
  'HEALTH_MINISTER': ['city', 'economy'],
  'DEFENSE_MINISTER': ['city', 'diplomacy'],
  'INTERIOR_MINISTER': ['economy', 'city'],
  'admin': ['economy', 'market', 'city', 'projects', 'diplomacy', 'research', 'cabinet']
};

exports.requireRole = (requiredPermission) => {
  return (req, res, next) => {
    const userRole = req.headers['x-cabinet-role'] || 'PM';
    const allowedPermissions = rolePermissions[userRole] || [];
    
    if (allowedPermissions.includes(requiredPermission)) {
      return next();
    }
    
    return res.status(403).json({ error: `Forbidden: Your role (${userRole}) does not have permission to access ${requiredPermission}.` });
  };
};
