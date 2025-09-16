'use client';

import { motion } from 'framer-motion';
import { Search, TrendingUp, Shield, Users, GitBranch, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { SearchBar } from '@/components/ui/SearchBar';
import { HealthScoreCard } from '@/components/ui/HealthScoreCard';

export function HeroSection() {
  const fadeInUp = {
    initial: { opacity: 0, y: 60 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6 }
  };

  const staggerChildren = {
    animate: {
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-purple-900">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5" />
      
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
        <motion.div
          className="text-center"
          variants={staggerChildren}
          initial="initial"
          animate="animate"
        >
          {/* Main Heading */}
          <motion.h1
            className="text-4xl md:text-6xl lg:text-7xl font-bold text-gray-900 dark:text-white mb-6"
            variants={fadeInUp}
          >
            Monitor the{' '}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Health
            </span>{' '}
            of Open Source
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 mb-8 max-w-3xl mx-auto"
            variants={fadeInUp}
          >
            Comprehensive insights into project sustainability, security vulnerabilities, 
            maintainer activity, and dependency health across the entire OSS ecosystem.
          </motion.p>

          {/* Search Bar */}
          <motion.div
            className="mb-12 max-w-2xl mx-auto"
            variants={fadeInUp}
          >
            <SearchBar
              placeholder="Search for any open source project..."
              onSearch={(query) => console.log('Search:', query)}
            />
          </motion.div>

          {/* Quick Stats */}
          <motion.div
            className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16 max-w-4xl mx-auto"
            variants={fadeInUp}
          >
            <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-lg p-4 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-center mb-2">
                <GitBranch className="h-6 w-6 text-blue-600" />
              </div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">2.5M+</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Projects Tracked</div>
            </div>
            
            <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-lg p-4 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-center mb-2">
                <Shield className="h-6 w-6 text-green-600" />
              </div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">15K+</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Security Scans</div>
            </div>
            
            <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-lg p-4 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-center mb-2">
                <Users className="h-6 w-6 text-purple-600" />
              </div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">500K+</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Maintainers</div>
            </div>
            
            <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-lg p-4 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-center mb-2">
                <AlertTriangle className="h-6 w-6 text-orange-600" />
              </div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">1.2K</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Active Alerts</div>
            </div>
          </motion.div>

          {/* Sample Health Cards */}
          <motion.div
            className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto mb-12"
            variants={fadeInUp}
          >
            <HealthScoreCard
              projectName="React"
              owner="facebook"
              healthScore={95}
              trend="up"
              metrics={{
                security: 98,
                maintenance: 94,
                community: 96,
                dependencies: 92
              }}
            />
            <HealthScoreCard
              projectName="Vue.js"
              owner="vuejs"
              healthScore={89}
              trend="stable"
              metrics={{
                security: 95,
                maintenance: 88,
                community: 91,
                dependencies: 85
              }}
            />
            <HealthScoreCard
              projectName="Angular"
              owner="angular"
              healthScore={87}
              trend="up"
              metrics={{
                security: 93,
                maintenance: 85,
                community: 89,
                dependencies: 82
              }}
            />
          </motion.div>

          {/* CTA Buttons */}
          <motion.div
            className="flex flex-col sm:flex-row gap-4 justify-center"
            variants={fadeInUp}
          >
            <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
              <TrendingUp className="mr-2 h-5 w-5" />
              Explore Dashboard
            </Button>
            <Button size="lg" variant="outline">
              <Search className="mr-2 h-5 w-5" />
              Browse Projects
            </Button>
          </motion.div>
        </motion.div>
      </div>

      {/* Floating Elements */}
      <div className="absolute top-20 left-10 w-20 h-20 bg-blue-500/10 rounded-full blur-xl animate-pulse" />
      <div className="absolute bottom-20 right-10 w-32 h-32 bg-purple-500/10 rounded-full blur-xl animate-pulse delay-1000" />
    </section>
  );
}