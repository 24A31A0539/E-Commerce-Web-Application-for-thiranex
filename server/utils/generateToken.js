import jwt from 'jsonwebtoken';

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'novamartsupersecretkey', {
    expiresIn: '30d',
  });
};

export default generateToken;
