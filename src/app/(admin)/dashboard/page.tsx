"use client";

import { useEffect, useState } from "react";
import { dashboardApi } from "@/lib/api";
import DashboardSummarySection from "@/components/admin/dashboard/DashboardSummarySection";
import DashboardInsightsSection from "@/components/admin/dashboard/DashboardInsightsSection";
import DashboardTransactionsSection from "@/components/admin/dashboard/DashboardTransactionsSection";
import type { Review, Transaction, WeeklyData } from "@/components/admin/dashboard/types";

export default function DashboardPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [katalogCount, setKatalogCount] = useState(0);
  const [tiketTerjualHariIni, setTiketTerjualHariIni] = useState(0);
  const [pendapatanHariIni, setPendapatanHariIni] = useState(0);
  const [weeklyData, setWeeklyData] = useState<WeeklyData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function fetchSummary() {
      try {
        const res = await dashboardApi.getSummary();
        if (!active) return;
        if (res.success && res.data) {
          const data = res.data;
          setTiketTerjualHariIni(Number(data.terjualHariIni) || 0);
          setPendapatanHariIni(Number(data.pendapatanHariIni) || 0);
          setKatalogCount(Number(data.totalKoleksi) || 0);
          setTransactions(Array.isArray(data.transactions) ? data.transactions : []);
          setReviews(
            Array.isArray(data.reviews)
              ? data.reviews.map((review) => ({ ...review, id: String(review.id) }))
              : [],
          );
          setWeeklyData(Array.isArray(data.weeklyData) ? data.weeklyData : []);
        }
      } catch (error) {
        console.warn("Gagal memuat ringkasan dashboard dari database", error);
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchSummary();
    return () => {
      active = false;
    };
  }, []);

  const exportToCSV = () => {
    const today = new Date().toISOString().slice(0, 10);
    const headers = "ID Transaksi,Nama Pembeli,Jumlah Tiket,Total Biaya,Status,Tanggal\n";
    const rows = transactions.map(
      (transaction) =>
        `${transaction.id},${transaction.name},${transaction.tickets},${transaction.total},${transaction.status},${transaction.date}`,
    );
    const blob = new Blob([headers + rows.join("\n")], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Laporan_Transaksi_Museum_${today}.csv`;
    link.click();
  };

  return (
    <div className="w-full min-w-0" style={{ fontFamily: "sans-serif", color: "#333", padding: "16px 8px", position: "relative" }}>
      {loading ? (
        <div className="flex min-h-[260px] flex-col items-center justify-center gap-3 rounded-2xl border border-[#E2DDD5] bg-white/80 p-8 text-center">
          <div className="h-7 w-7 animate-spin rounded-full border-4 border-[#2C4A2C] border-t-transparent" />
          <p className="text-xs font-semibold tracking-wide text-[#556052]">
            Memuat data realtime dari database...
          </p>
        </div>
      ) : (
        <>
          <DashboardSummarySection
            ticketsSold={tiketTerjualHariIni}
            revenue={pendapatanHariIni}
            collectionCount={katalogCount}
          />
          <DashboardInsightsSection weeklyData={weeklyData} reviews={reviews} />
          <DashboardTransactionsSection transactions={transactions} onExport={exportToCSV} />
        </>
      )}
    </div>
  );
}