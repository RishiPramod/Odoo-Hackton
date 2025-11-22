import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { UserModel } from '../models/User';
import { hashPassword, comparePassword } from '../utils/password';
import { generateToken } from '../utils/jwt';
import { generateOTP, storeOTP, verifyOTP } from '../utils/otp';
import { sendOTPEmail } from '../utils/email';
import { signupSchema, loginSchema, forgotPasswordSchema, verifyOTPSchema } from '../utils/validation';
import { ApiResponse, User } from '../../../shared/types';

export async function signup(req: AuthRequest, res: Response): Promise<void> {
  try {
    const validated = signupSchema.parse(req.body);

    // Check if loginId already exists
    const existingUser = await UserModel.findByLoginId(validated.loginId);
    if (existingUser) {
      const response: ApiResponse<null> = {
        success: false,
        message: 'Login ID already exists',
      };
      res.status(400).json(response);
      return;
    }

    // Check if email already exists
    const existingEmail = await UserModel.findByEmail(validated.email);
    if (existingEmail) {
      const response: ApiResponse<null> = {
        success: false,
        message: 'Email already registered',
      };
      res.status(400).json(response);
      return;
    }

    // Hash password
    const hashedPassword = await hashPassword(validated.password);

    // Create user
    const user = await UserModel.create({
      loginId: validated.loginId,
      email: validated.email,
      password: hashedPassword,
      role: 'warehouse_staff',
    });

    // Generate token
    const token = generateToken({
      userId: user._id!,
      loginId: user.loginId,
      email: user.email,
    });

    // Set cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    const { password, ...userWithoutPassword } = user;
    const response: ApiResponse<User> = {
      success: true,
      data: userWithoutPassword,
      message: 'User created successfully',
    };
    res.status(201).json(response);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      const response: ApiResponse<null> = {
        success: false,
        message: 'Validation error',
        error: error.errors.map((e: any) => `${e.path.join('.')}: ${e.message}`).join(', '),
      };
      res.status(400).json(response);
      return;
    }
    console.error('Signup error:', error);
    const response: ApiResponse<null> = {
      success: false,
      message: 'Failed to create user',
    };
    res.status(500).json(response);
  }
}

export async function login(req: AuthRequest, res: Response): Promise<void> {
  try {
    const validated = loginSchema.parse(req.body);

    // Find user by loginId
    const user = await UserModel.findByLoginId(validated.loginId);
    if (!user || !user.password) {
      const response: ApiResponse<null> = {
        success: false,
        message: 'Invalid Login ID or Password',
      };
      res.status(401).json(response);
      return;
    }

    // Verify password
    const isPasswordValid = await comparePassword(validated.password, user.password);
    if (!isPasswordValid) {
      const response: ApiResponse<null> = {
        success: false,
        message: 'Invalid Login ID or Password',
      };
      res.status(401).json(response);
      return;
    }

    // Generate token
    const token = generateToken({
      userId: user._id!,
      loginId: user.loginId,
      email: user.email,
    });

    // Set cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    const { password, ...userWithoutPassword } = user;
    const response: ApiResponse<User> = {
      success: true,
      data: userWithoutPassword,
      message: 'Login successful',
    };
    res.status(200).json(response);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      const response: ApiResponse<null> = {
        success: false,
        message: 'Validation error',
        error: error.errors.map((e: any) => `${e.path.join('.')}: ${e.message}`).join(', '),
      };
      res.status(400).json(response);
      return;
    }
    console.error('Login error:', error);
    const response: ApiResponse<null> = {
      success: false,
      message: 'Login failed',
    };
    res.status(500).json(response);
  }
}

export async function forgotPassword(req: AuthRequest, res: Response): Promise<void> {
  try {
    const validated = forgotPasswordSchema.parse(req.body);

    // Find user by email
    const user = await UserModel.findByEmail(validated.email);
    if (!user) {
      // Don't reveal if email exists or not for security
      const response: ApiResponse<null> = {
        success: true,
        message: 'If the email exists, an OTP has been sent',
      };
      res.status(200).json(response);
      return;
    }

    // Generate and store OTP
    const otp = generateOTP();
    storeOTP(validated.email, otp);

    // Send OTP email
    await sendOTPEmail(validated.email, otp);

    const response: ApiResponse<null> = {
      success: true,
      message: 'OTP sent to email',
    };
    res.status(200).json(response);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      const response: ApiResponse<null> = {
        success: false,
        message: 'Validation error',
        error: error.errors.map((e: any) => `${e.path.join('.')}: ${e.message}`).join(', '),
      };
      res.status(400).json(response);
      return;
    }
    console.error('Forgot password error:', error);
    const response: ApiResponse<null> = {
      success: false,
      message: 'Failed to send OTP',
    };
    res.status(500).json(response);
  }
}

export async function verifyOTP(req: AuthRequest, res: Response): Promise<void> {
  try {
    const validated = verifyOTPSchema.parse(req.body);

    // Verify OTP
    const isValid = verifyOTP(validated.email, validated.otp);
    if (!isValid) {
      const response: ApiResponse<null> = {
        success: false,
        message: 'Invalid or expired OTP',
      };
      res.status(400).json(response);
      return;
    }

    // Find user
    const user = await UserModel.findByEmail(validated.email);
    if (!user) {
      const response: ApiResponse<null> = {
        success: false,
        message: 'User not found',
      };
      res.status(404).json(response);
      return;
    }

    // Update password
    const hashedPassword = await hashPassword(validated.newPassword);
    await UserModel.update(user._id!, { password: hashedPassword });

    const response: ApiResponse<null> = {
      success: true,
      message: 'Password reset successfully',
    };
    res.status(200).json(response);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      const response: ApiResponse<null> = {
        success: false,
        message: 'Validation error',
        error: error.errors.map((e: any) => `${e.path.join('.')}: ${e.message}`).join(', '),
      };
      res.status(400).json(response);
      return;
    }
    console.error('Verify OTP error:', error);
    const response: ApiResponse<null> = {
      success: false,
      message: 'Failed to reset password',
    };
    res.status(500).json(response);
  }
}

export async function getMe(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      const response: ApiResponse<null> = {
        success: false,
        message: 'User not authenticated',
      };
      res.status(401).json(response);
      return;
    }

    const user = await UserModel.findById(req.user.userId);
    if (!user) {
      const response: ApiResponse<null> = {
        success: false,
        message: 'User not found',
      };
      res.status(404).json(response);
      return;
    }

    const { password, ...userWithoutPassword } = user;
    const response: ApiResponse<User> = {
      success: true,
      data: userWithoutPassword,
    };
    res.status(200).json(response);
  } catch (error) {
    console.error('Get me error:', error);
    const response: ApiResponse<null> = {
      success: false,
      message: 'Failed to get user',
    };
    res.status(500).json(response);
  }
}

export async function logout(req: AuthRequest, res: Response): Promise<void> {
  res.clearCookie('token');
  const response: ApiResponse<null> = {
    success: true,
    message: 'Logged out successfully',
  };
  res.status(200).json(response);
}

