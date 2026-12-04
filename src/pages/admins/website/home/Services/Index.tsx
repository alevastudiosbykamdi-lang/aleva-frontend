"use client";

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import Service from "./Services";
import CreateMood from "./Mood";
import AvailabilityPage from "./Availability";
import MakeupPage from "./Makeup";

const ServicesPage = () => {
  const tabClass =
    "w-full shrink-0 justify-start whitespace-nowrap rounded-none px-3 py-2.5 text-xs text-[#817468] data-[state=active]:bg-[#2c2825] data-[state=active]:text-white";

  return (
    <div className="w-full min-w-0 max-w-full space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-light text-[#2c2825]">
          Studio Management
        </h1>

        <p className="mt-2 text-xs text-[#887b6e]">
          Manage studio services, inspirations, moods and availability.
        </p>
      </div>

      <Tabs
        defaultValue="services"
        orientation="vertical"
        className="flex w-full min-w-0 max-w-full flex-col gap-5 md:flex-row md:items-start md:gap-5"
      >
        <TabsList className="flex h-auto w-full shrink-0 flex-row justify-start gap-1 overflow-x-auto rounded-none border-b border-[#ded3c5] bg-transparent p-0 pb-2 md:w-fit md:min-w-0 md:flex-col md:items-stretch md:overflow-visible md:border-b-0 md:border-r md:pb-0 md:pr-3">
          <TabsTrigger value="services" className={tabClass}>
            Services
          </TabsTrigger>

          <TabsTrigger value="inspirations" className={tabClass}>
            Inspirations
          </TabsTrigger>

          <TabsTrigger value="availability" className={tabClass}>
            Availability
          </TabsTrigger>

          <TabsTrigger value="moods" className={tabClass}>
            Makeup
          </TabsTrigger>
        </TabsList>

        <div className="min-w-0 max-w-full flex-1">
          <TabsContent value="services" className="mt-0 w-full min-w-0">
            <Service />
          </TabsContent>

          <TabsContent value="inspirations" className="mt-0 w-full min-w-0" ><CreateMood/></TabsContent>

          <TabsContent value="availability" className="mt-0 w-full min-w-0" ><AvailabilityPage/></TabsContent>

          <TabsContent value="moods" className="mt-0 w-full min-w-0" ><MakeupPage/></TabsContent>
        </div>
      </Tabs>
    </div>
  );
};

export default ServicesPage;