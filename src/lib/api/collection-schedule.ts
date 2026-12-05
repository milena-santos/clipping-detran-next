import { apiRequest } from "@/lib/api/client";

type CollectionSchedule = {
  run_times: string[];
  timezone: "America/Sao_Paulo";
};

const schedulePath = "/api/v1/collection-schedule/";

export function getCollectionSchedule() {
  return apiRequest<CollectionSchedule>(schedulePath);
}

export function updateCollectionSchedule(runTimes: string[]) {
  return apiRequest<CollectionSchedule>(schedulePath, {
    method: "PATCH",
    body: { run_times: runTimes },
  });
}
