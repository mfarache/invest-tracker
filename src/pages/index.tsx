import React from 'react';
import InvestmentDashboard from '../components/InvestmentDashboard';

export default function Home() {
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">Investment Tracker</h1>
      <InvestmentDashboard />
    </div>
  );
}
