import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import StudioBookingDetailsPage from "../StudioBookingDetailsPage";
import BookingDetailsPage from "./BookingDetail";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
const StudioBookingDetailPage = () => {
  return (
    <>
      <div className="py-10">
        <Link
          to="/bookings"
          className="mb-5 inline-flex items-center gap-2 text-sm text-[#887a6d] transition hover:text-[#2c2825]"
        >
          <ArrowLeft size={16} />
          Back to bookings
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#2c2825]">
              Booking workspace
            </h1>

            <p className="mt-1 text-sm text-[#887a6d]">
              View Information and Manage photos for this booking.
            </p>
          </div>
        </div>
      </div>
      <Tabs defaultValue="details" className="w-full">
        <TabsList className="mb-6 grid h-12 w-full max-w-md grid-cols-2 rounded-xl bg-[#f1ece7] p-1">
          <TabsTrigger
            value="details"
            className="rounded-lg text-sm font-medium data-[state=active]:bg-white data-[state=active]:text-[black] data-[state=active]:shadow-sm"
          >
            Booking Details
          </TabsTrigger>

          <TabsTrigger
            value="uploads"
            className="rounded-lg text-sm font-medium data-[state=active]:bg-white data-[state=active]:text-[black] data-[state=active]:shadow-sm"
          >
            Upload Photos
          </TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="mt-0">
          <BookingDetailsPage />
        </TabsContent>

        <TabsContent value="uploads" className="mt-0">
          <StudioBookingDetailsPage />
        </TabsContent>
      </Tabs>
    </>
  );
};

export default StudioBookingDetailPage;
