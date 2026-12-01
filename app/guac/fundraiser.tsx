import { getSCData, numberWithCommas } from "./util";
import { offlineDonations } from "./config";

export default async function Fundraiser() {
  const kesemData = await getSCData(process.env.NEXT_PUBLIC_KESEM_FUNDRAISINGID || "");
  const kesemFundraiser = kesemData.fundraiser;
  const raisedAmount =
    Number(kesemFundraiser?.progress_bar_amount ?? 0) +
    offlineDonations.reduce((total, donation) => total + donation.amount, 0);
  const goalAmount = Number(kesemFundraiser?.goal_raw ?? 0);
  const percentToGoal = goalAmount > 0 ? (raisedAmount / goalAmount) * 100 : 0;

  return (
    <div className="w-full max-w-[600px] cursor-default">
      <div className="flex justify-between items-end mb-2 w-full">
        <p className="text-3xl font-bold text-white">
          ${numberWithCommas(Math.round(raisedAmount))}{" "}
          <span className="text-lg text-gray-300">raised</span>
        </p>
        <p className="text-base font-medium text-gray-100">
          Goal: ${numberWithCommas(Math.round(goalAmount))}
        </p>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-6 overflow-hidden">
        <div
          className="bg-[#94C73D] h-6 rounded-full flex justify-end items-center transition-all duration-500 ease-in-out"
          style={{
            width: `${Math.min(percentToGoal, 100)}%`,
          }}
        >
          <span className="text-base font-bold text-black mr-3">
            {Math.round(percentToGoal)}%{percentToGoal >= 100 ? " 🎉" : ""}
          </span>
        </div>
      </div>
    </div>
  );
}

export function FundraiserSkeleton() {
  return (
    <div className="w-full max-w-[600px] cursor-default">
      <div className="flex justify-between items-end mb-2 w-full">
        <p className="text-3xl font-bold text-white">
          <span className="animate-pulse">$0,000</span> <span className="text-lg text-gray-300">raised</span>
        </p>
        <p className="text-base font-medium text-gray-100">
          Goal: <span className="animate-pulse">$0,000</span>
        </p>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-6 overflow-hidden animate-pulse"></div>
    </div>
  );
}
