import type { MetadataRoute } from "next";
import {
  SEED_DRIVERS,
  SEED_RACES,
  SEED_TEAMS,
} from "@/lib/data/f1SeedData";

const SITE_URL = "https://f1community-minseok-chois-projects.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths = [
    "",
    "/community",
    "/lounge",
    "/races",
    "/standings",
    "/circuits",
    "/drivers",
    "/teams",
    "/compare",
    "/simulator",
    "/predictions",
    "/regulations",
    "/guide",
    "/history",
    "/radio",
    "/pricing",
    "/terms",
    "/privacy",
    "/refund",
  ];

  const now = new Date("2026-12-26T00:00:00Z");

  const staticEntries: MetadataRoute.Sitemap = staticPaths.map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency:
      path === "" ||
      path === "/community" ||
      path === "/lounge" ||
      path === "/standings"
        ? "daily"
        : "weekly",
    priority:
      path === ""
        ? 1.0
        : path === "/community" || path === "/races"
          ? 0.9
          : path === "/lounge"
            ? 0.8
            : 0.7,
  }));

  const raceEntries: MetadataRoute.Sitemap = SEED_RACES.map((race) => ({
    url: `${SITE_URL}/races/${race.id}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const driverEntries: MetadataRoute.Sitemap = SEED_DRIVERS.map((driver) => ({
    url: `${SITE_URL}/drivers/${driver.id}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  const teamEntries: MetadataRoute.Sitemap = SEED_TEAMS.map((team) => ({
    url: `${SITE_URL}/teams/${team.id}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  return [...staticEntries, ...raceEntries, ...driverEntries, ...teamEntries];
}
