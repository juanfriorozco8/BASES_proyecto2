// Verifica que el usuario tenga sesión activa
function requireAuth(req, res, next) {
  if (!req.session || !req.session.user) {
    return res.status(401).json({ error: 'No autenticado' });
  }
  next();
}

// Acepta uno o varios roles permitidos
// Uso: requireRole('gerente')  o  requireRole('gerente', 'vendedor')
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.session || !req.session.user) {
      return res.status(401).json({ error: 'No autenticado' });
    }
    if (!roles.includes(req.session.user.rol)) {
      return res.status(403).json({
        error: `Acceso denegado. Se requiere uno de estos roles: ${roles.join(', ')}`,
      });
    }
    next();
  };
}

// Alias para compatibilidad con código existente
const requireAdmin = requireRole('gerente');

module.exports = { requireAuth, requireRole, requireAdmin };
