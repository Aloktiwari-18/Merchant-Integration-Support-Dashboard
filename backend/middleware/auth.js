import jwt from 'jsonwebtoken';

export const auth = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

export const agentOnly = (req, res, next) => {
  if (req.user.role !== 'agent') {
    return res.status(403).json({ message: 'Only agents can access this' });
  }
  next();
};

export const merchantOnly = (req, res, next) => {
  if (req.user.role !== 'merchant') {
    return res.status(403).json({ message: 'Only merchants can access this' });
  }
  next();
};
