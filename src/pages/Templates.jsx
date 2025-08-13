import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import SafeIcon from '../common/SafeIcon';
import * as FiIcons from 'react-icons/fi';

const { FiFileText, FiPlus, FiStar, FiCalendar, FiUsers } = FiIcons;

function Templates() {
  const navigate = useNavigate();
  const { state, actions } = useApp();

  const handleUseTemplate = (template) => {
    actions.createKhutbah({
      title: `${template.name} - ${new Date().toLocaleDateString()}`,
      content: template.content
    });
    navigate(`/builder/${state.currentKhutbah?.id}`);
  };

  const templateCategories = [
    {
      title: 'Standard Templates',
      icon: FiFileText,
      templates: state.templates.filter(t => ['standard', 'social-issues'].includes(t.id))
    },
    {
      title: 'Special Occasions',
      icon: FiStar,
      templates: state.templates.filter(t => t.id.includes('eid'))
    }
  ];

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto h-full overflow-y-auto mobile-scroll">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 md:mb-8"
      >
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-1 md:mb-2">Khutbah Templates</h1>
        <p className="text-sm md:text-base text-gray-600">
          Start with pre-built structures to streamline your sermon preparation
        </p>
      </motion.div>

      {/* Template Categories */}
      {templateCategories.map((category, categoryIndex) => (
        <motion.div
          key={category.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: categoryIndex * 0.1 }}
          className="mb-8 md:mb-12"
        >
          <div className="flex items-center space-x-3 mb-4 md:mb-6">
            <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
              <SafeIcon icon={category.icon} className="w-4 h-4 text-primary-600" />
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-gray-900">{category.title}</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {category.templates.map((template, templateIndex) => (
              <TemplateCard
                key={template.id}
                template={template}
                onUse={() => handleUseTemplate(template)}
                delay={templateIndex * 0.1}
              />
            ))}
          </div>
        </motion.div>
      ))}

      {/* Custom Template Suggestion */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-gradient-to-br from-primary-50 to-primary-100 rounded-xl p-6 md:p-8 text-center mb-6"
      >
        <SafeIcon icon={FiUsers} className="w-10 md:w-12 h-10 md:h-12 text-primary-600 mx-auto mb-3 md:mb-4" />
        <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-2">Need a Custom Template?</h3>
        <p className="text-sm md:text-base text-gray-600 mb-4 md:mb-6 max-w-2xl mx-auto px-4">
          Every community has unique needs. We're continuously adding new templates based on
          feedback from Imams and Khatibs worldwide.
        </p>
        <button className="inline-flex items-center space-x-2 px-4 md:px-6 py-2 md:py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm md:text-base touch-active">
          <span>Request New Template</span>
        </button>
      </motion.div>
    </div>
  );
}

function TemplateCard({ template, onUse, delay }) {
  const getTemplateIcon = (id) => {
    if (id.includes('eid')) return FiStar;
    if (id.includes('social')) return FiUsers;
    return FiFileText;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      whileHover={{ y: -4 }}
      className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-300 touch-active"
    >
      <div className="p-4 md:p-6">
        <div className="flex items-center space-x-3 mb-3 md:mb-4">
          <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <SafeIcon icon={getTemplateIcon(template.id)} className="w-5 h-5 text-primary-600" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-base md:text-lg font-semibold text-gray-900 truncate">{template.name}</h3>
          </div>
        </div>

        <p className="text-gray-600 text-xs md:text-sm mb-4 md:mb-6 line-clamp-3">
          {template.description}
        </p>

        <button
          onClick={onUse}
          className="flex items-center justify-center space-x-2 w-full px-3 md:px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm md:text-base touch-active"
        >
          <SafeIcon icon={FiPlus} className="w-4 h-4" />
          <span>Use Template</span>
        </button>
      </div>
    </motion.div>
  );
}

export default Templates;