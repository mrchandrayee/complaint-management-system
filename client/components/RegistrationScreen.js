import { useState } from 'react';
import { motion } from 'framer-motion';
import { MessageSquareIcon, WrenchIcon, ArrowRightIcon } from 'lucide-react';

const RegistrationScreen = ({ onRoleSelect }) => {
  const [selectedRole, setSelectedRole] = useState(null);
  const [isAnimating, setIsAnimating] = useState(false);

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setIsAnimating(true);
    setTimeout(() => {
      onRoleSelect?.(role);
    }, 300);
  };

  const roles = [
    {
      id: 'poster',
      title: 'Post a Problem',
      description: 'Share issues that need solving',
      icon: MessageSquareIcon,
      color: 'bg-gradient-to-br from-blue-500 to-purple-600',
      hoverColor: 'hover:from-blue-600 hover:to-purple-700',
    },
    {
      id: 'solver',
      title: 'Solve Problems',
      description: 'Help others by providing solutions',
      icon: WrenchIcon,
      color: 'bg-gradient-to-br from-green-500 to-teal-600',
      hoverColor: 'hover:from-green-600 hover:to-teal-700',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Join Our Community
          </h1>
          <p className="text-gray-600">
            Choose how you'd like to participate
          </p>
        </motion.div>

        {/* Role Selection Cards */}
        <div className="space-y-4">
          {roles.map((role, index) => {
            const Icon = role.icon;
            return (
              <motion.div
                key={role.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`
                  relative overflow-hidden rounded-2xl cursor-pointer group
                  ${role.color} ${role.hoverColor}
                  transition-all duration-300 shadow-lg hover:shadow-xl
                  ${selectedRole === role.id ? 'ring-4 ring-white ring-opacity-60' : ''}
                `}
                onClick={() => handleRoleSelect(role.id)}
              >
                <div className="p-6 text-white">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="bg-white bg-opacity-20 p-3 rounded-xl">
                        <Icon className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold">
                          {role.title}
                        </h3>
                        <p className="text-white text-opacity-90 text-sm">
                          {role.description}
                        </p>
                      </div>
                    </div>
                    <ArrowRightIcon 
                      className={`w-5 h-5 transform transition-transform group-hover:translate-x-1 ${
                        selectedRole === role.id ? 'translate-x-1' : ''
                      }`} 
                    />
                  </div>
                </div>
                
                {/* Shimmer effect */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white via-transparent opacity-20 -skew-x-12 transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center mt-8"
        >
          <p className="text-sm text-gray-500">
            You can always switch roles later in your profile
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default RegistrationScreen;
