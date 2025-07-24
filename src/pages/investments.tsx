import React from 'react';
import Head from 'next/head';
import InvestmentDashboard from '../components/InvestmentDashboard';

const InvestmentsPage: React.FC = () => {
  return (
    <>
      <Head>
        <title>Investment Tracker - Portfolio Analysis</title>
        <meta name="description" content="Track and analyze your investment portfolio performance" />
      </Head>
      
      <InvestmentDashboard />
    </>
  );
};

export default InvestmentsPage;
