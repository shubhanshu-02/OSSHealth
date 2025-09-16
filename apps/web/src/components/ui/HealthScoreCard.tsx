'use client';

import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus, Shield, Users, GitBranch, Package } from 'lucide-react';
import { cn } from '@/lib/utils';

interface HealthScoreCardProps {
  projectName: string;
  owner: string;
  healthScore: number;
  trend: 'up' | 'down' | 'stable';
  metrics: {
    security: number;
    maintenance: number;
    community: number;
    dependencies: number;
  };
  className?: string;
}

export function HealthScoreCard({
  projectName,
  owner,
  healthScore,
  trend,
  metrics,
  className
}: HealthScoreCardProps) {
  const getHealthColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 80) return 'text-blue-600';
    if (score >= 70) return 'text-yellow-600';
    if (score >= 60) return 'text-orange-600';
    return 'text-red-600';
  };

  const getHealthBg = (score: number) => {
    if (score >= 90) return 'from-green-500 to-green-600';
    if (score >= 80) return 'from-blue-500 to-blue-600';
    if (score >= 70) return 'from-yellow-500 to-yellow-600';
    if (score >= 60) return 'from-orange-500 to-orange-600';
    return 'from-red-500 to-red-600';
  };

  const getTrendIcon = () => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'down':
        return <TrendingDown className="h-4 w-4 text-red-600" />;
      default:
        return <Minus className="h-4 w-4 text-gray-600" />;
    }
  };

  return (
    <motion.div
      className={cn(
        'bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm hover:shadow-md transition-all duration-200',
        className
      )}
      whileHover={{ y: -2 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {projectName}
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {owner}
          </p>
        </div>
        <div className="flex items-center gap-1">
          {getTrendIcon()}
        </div>
      </div>

      {/* Health Score */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Health Score
          </span>
          <span className={cn('text-2xl font-bold', getHealthColor(healthScore))}>
            {healthScore}
          </span>
        </div>
        
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <div
            className={cn('h-2 rounded-full bg-gradient-to-r', getHealthBg(healthScore))}
            style={{ width: `${healthScore}%` }}
          />
        </div>
      </div>

      {/* Metrics */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-green-600" />
            <span className="text-sm text-gray-700 dark:text-gray-300">Security</span>
          </div>
          <span className={cn('text-sm font-medium', getHealthColor(metrics.security))}>
            {metrics.security}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GitBranch className="h-4 w-4 text-blue-600" />
            <span className="text-sm text-gray-700 dark:text-gray-300">Maintenance</span>
          </div>
          <span className={cn('text-sm font-medium', getHealthColor(metrics.maintenance))}>
            {metrics.maintenance}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-purple-600" />
            <span className="text-sm text-gray-700 dark:text-gray-300">Community</span>
          </div>
          <span className={cn('text-sm font-medium', getHealthColor(metrics.community))}>
            {metrics.community}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 text-orange-600" />
            <span className="text-sm text-gray-700 dark:text-gray-300">Dependencies</span>
          </div>
          <span className={cn('text-sm font-medium', getHealthColor(metrics.dependencies))}>
            {metrics.dependencies}
          </span>
        </div>
      </div>

      {/* Action Button */}
      <button className="w-full mt-4 py-2 px-4 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors text-sm font-medium">
        View Details
      </button>
    </motion.div>
  );
}