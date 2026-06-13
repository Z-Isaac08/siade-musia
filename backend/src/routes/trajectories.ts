import { Router } from "express";
import { prisma } from "../lib/prisma";

const router = Router();

router.get("/", async (req, res) => {
  const trajectories = await prisma.trajectory.findMany({
    include: {
      steps: { include: { artwork: true }, orderBy: { stepOrder: "asc" } },
    },
    orderBy: { createdAt: "desc" },
  });
  res.json({ success: true, data: trajectories });
});

router.post("/", async (req, res) => {
  try {
    const { name, description, estimatedDuration, steps } = req.body;

    const trajectory = await prisma.trajectory.create({
      data: {
        name,
        description,
        estimatedDuration,
        steps: {
          create: steps.map((step: any, index: number) => ({
            artworkId: step.artworkId,
            stepOrder: index,
            stopDuration: step.stopDuration || 30,
          })),
        },
      },
      include: { steps: true },
    });

    res.json({ success: true, data: trajectory });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    await prisma.trajectory.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
});

export default router;
