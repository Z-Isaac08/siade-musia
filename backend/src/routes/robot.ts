import axios from 'axios';
import { Router } from 'express';

const router = Router();

// Configuration
const ROS_BRIDGE_URL = process.env.ROS_BRIDGE_URL || 'http://localhost:8001';

/**
 * GET /api/robot/status
 * Get all robots status (relayed from ROS bridge)
 */
router.get('/status', async (req, res) => {
  try {
    const response = await axios.get(`${ROS_BRIDGE_URL}/robot/status`);
    res.json({
      success: true,
      data: Array.isArray(response.data) ? response.data : [response.data],
    });
  } catch (error) {
    console.error('Error fetching robot status:', error);
    res.status(503).json({
      success: false,
      error: 'ROS Bridge unavailable or no robot data',
    });
  }
});

/**
 * GET /api/robot/status/:robotId
 * Get specific robot status
 */
router.get('/status/:robotId', async (req, res) => {
  try {
    const { robotId } = req.params;
    const response = await axios.get(`${ROS_BRIDGE_URL}/robot/status/${robotId}`);
    res.json({
      success: true,
      data: response.data,
    });
  } catch (error) {
    console.error('Error fetching robot status:', error);
    res.status(503).json({
      success: false,
      error: 'ROS Bridge unavailable or robot not found',
    });
  }
});

export default router;
