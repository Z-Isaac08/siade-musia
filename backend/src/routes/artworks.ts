import { Router } from "express";
import { prisma } from "../lib/prisma";

const router = Router();

router.get("/", async (req, res) => {
  const artworks = await prisma.artwork.findMany({
    orderBy: { createdAt: "desc" },
  });
  res.json({ success: true, data: artworks });
});

router.post("/", async (req, res) => {
  try {
    const artwork = await prisma.artwork.create({
      data: req.body,
    });
    res.json({ success: true, data: artwork });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    await prisma.artwork.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
});

export default router;
