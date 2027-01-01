import authService from "../services/auth.service.js";
import { generateJWT } from "../utils/jwt.js";

const register = async (req, res) => {

  try {
    const newUser = await authService.register(req.body);

    const token = generateJWT(newUser);

    // res.cookie("authToken", token, { maxAge: 1000 * 60 * 60 * 24 });
    res.cookie("authToken", token, { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: 1000 * 60 * 60 * 24 });

    return res.status(201).send({ ...newUser, token });
  } catch (error) {
    return res.status(error?.status || 400).send(error.message);
  }
};

const login = async (req, res) => {

  try {
    const loggedUser = await authService.login(req.body);

    const token = generateJWT(loggedUser);

    // res.cookie("authToken", token, {maxAge: 1000 * 60 * 60 * 24 });
    res.cookie("authToken", token, { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: 1000 * 60 * 60 * 24 });
    console.log(res.getHeader("Set-Cookie"))
    return res.send({ ...loggedUser, token });
  } catch (error) {
    return res.status(error?.status || 400).send(error.message);
  }
};

const logout = async (req, res) => {
  res.clearCookie("authToken", {
    httpOnly: true,
    secure: false,
    sameSite: 'lax',
    path: "/"
  });


  res.status(200).json({
    success: true,
    message: "Logged out successfully"
  })
}

const forgetPassword = async (req, res) => {
  try {
    const data = await authService.forgetPassword(req.body.email);
    return res.send(data);
  } catch (error) {
    return res.status(error?.status || 400).send(error.message);
  }
};

const resetPassword = async (req, res) => {
  try {
    const data = await authService.resetPassword(
      req.body.password,
      req.params.id,
    );
    return res.send(data);
  } catch (error) {
    return res.status(error?.status || 400).send(error.message);
  }
};


const verifyResetToken = async (req, res) => {
  try {
    const data = await authService.verifyResetToken(req.body.token);

    return res.status(200).json({ success: true, message: "Valid token", data })
  } catch (error) {
    return res.status(400).send(error.message);
  }
}
export default { login, logout, register, forgetPassword, resetPassword, verifyResetToken };
