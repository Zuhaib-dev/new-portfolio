"use client";

import { preference } from "./use-appearance";

const types = ["oneko", "oneko-white", "oneko-multiple", "custom", "off"] as const;
export type FollowerType = (typeof types)[number];
const useCompanion = preference<FollowerType>("follower-type", "off", types);

export function useFollower() {
  const [followerType, setFollowerType] = useCompanion();
  return { followerType, setFollowerType };
}
