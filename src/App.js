import React, { useState, useEffect } from 'react';
import { Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';

const DEFAULT_COMPONENTS = [
  { name: 'Prequiz', weight: 10, score: '' },
  { name: 'Lab Report', weight: 65, score: '' },
  { name: 'Effort', weight: 15, score: '' },
  { name: 'Postquiz', weight: 10, score: '' }
];

export default function LabGradeCalculator() {
  const [classes, setClasses] = useState([]);

  // Load data from localStorage on component mount
  useEffect(() => {
    const savedClasses = localStorage.getItem('labGradeCalculatorData');
    if (savedClasses) {
      try {
        setClasses(JSON.parse(savedClasses));
      } catch (error) {
        console.error('Error loading saved data:', error);
      }
    }
  }, []);

  // Save data to localStorage whenever classes change
  useEffect(() => {
    localStorage.setItem('labGradeCalculatorData', JSON.stringify(classes));
  }, [classes]);

  const addClass = () => {
    setClasses([...classes, {
      id: Date.now(),
      name: `Class ${classes.length + 1}`,
      labWeight: '',
      labs: [],
      expanded: true
    }]);
  };

  const deleteClass = (classId) => {
    setClasses(classes.filter(c => c.id !== classId));
  };

  const updateClassName = (classId, newName) => {
    setClasses(classes.map(c => 
      c.id === classId ? { ...c, name: newName } : c
    ));
  };

  const updateClassLabWeight = (classId, value) => {
    setClasses(classes.map(c => 
      c.id === classId ? { ...c, labWeight: value } : c
    ));
  };

  const toggleClassExpanded = (classId) => {
    setClasses(classes.map(c => 
      c.id === classId ? { ...c, expanded: !c.expanded } : c
    ));
  };

  const addLab = (classId) => {
    setClasses(classes.map(c => 
      c.id === classId ? {
        ...c,
        labs: [...c.labs, {
          id: Date.now(),
          components: JSON.parse(JSON.stringify(DEFAULT_COMPONENTS))
        }]
      } : c
    ));
  };

  const deleteLab = (classId, labId) => {
    setClasses(classes.map(c => 
      c.id === classId ? {
        ...c,
        labs: c.labs.filter(l => l.id !== labId)
      } : c
    ));
  };

  const updateComponent = (classId, labId, compIndex, field, value) => {
    setClasses(classes.map(c => 
      c.id === classId ? {
        ...c,
        labs: c.labs.map(l => 
          l.id === labId ? {
            ...l,
            components: l.components.map((comp, idx) => 
              idx === compIndex ? { ...comp, [field]: value } : comp
            )
          } : l
        )
      } : c
    ));
  };

  const deleteComponent = (classId, labId, compIndex) => {
    setClasses(classes.map(c => 
      c.id === classId ? {
        ...c,
        labs: c.labs.map(l => 
          l.id === labId ? {
            ...l,
            components: l.components.filter((_, idx) => idx !== compIndex)
          } : l
        )
      } : c
    ));
  };

  const addComponent = (classId, labId) => {
    setClasses(classes.map(c => 
      c.id === classId ? {
        ...c,
        labs: c.labs.map(l => 
          l.id === labId ? {
            ...l,
            components: [...l.components, { name: 'New Component', weight: 0, score: '' }]
          } : l
        )
      } : c
    ));
  };

  const calculateLabTotal = (components) => {
    const totalWeight = components.reduce((sum, c) => sum + parseFloat(c.weight || 0), 0);
    const totalScore = components.reduce((sum, c) => sum + parseFloat(c.score || 0), 0);
    
    // Check if we have valid numbers
    if (totalWeight === 0 || isNaN(totalScore)) return null;
    
    // Calculate percentage: (totalScore / totalWeight) * 100
    return (totalScore / totalWeight) * 100;
  };

  const calculateLabAverage = (labs) => {
    const validTotals = labs
      .map(l => calculateLabTotal(l.components))
      .filter(t => t !== null);
    
    if (validTotals.length === 0) return null;
    return validTotals.reduce((sum, t) => sum + t, 0) / validTotals.length;
  };

  const calculateClassContribution = (cls) => {
    const labAvg = calculateLabAverage(cls.labs);
    const labWeight = parseFloat(cls.labWeight);
    
    if (labAvg === null || isNaN(labWeight)) return null;
    return (labAvg * labWeight) / 100;
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold text-gray-900 mb-2">Lab Grade Calculator</h1>
          <p className="text-gray-600">Calculate lab contributions to your course grades</p>
        </div>

        <div className="flex gap-4 mb-6">
          <button
            onClick={addClass}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 font-medium"
          >
            <Plus size={20} />
            Add Class
          </button>
          
          {classes.length > 0 && (
            <button
              onClick={() => {
                if (window.confirm('Are you sure you want to clear all data?')) {
                  setClasses([]);
                  localStorage.removeItem('labGradeCalculatorData');
                }
              }}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2 font-medium"
            >
              <Trash2 size={20} />
              Clear All Data
            </button>
          )}
        </div>

        <div className="space-y-6">
          {classes.map((cls, classIndex) => {
            const labAvg = calculateLabAverage(cls.labs);
            const classContribution = calculateClassContribution(cls);

            return (
              <div key={cls.id} className="bg-white rounded-lg shadow-sm border border-gray-200">
                <div className="p-6 border-b border-gray-200">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <input
                        type="text"
                        value={cls.name}
                        onChange={(e) => updateClassName(cls.id, e.target.value)}
                        className="text-xl font-semibold text-gray-900 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-blue-500 focus:outline-none px-1 py-0"
                        style={{ minWidth: '120px' }}
                      />
                      <button
                        onClick={() => toggleClassExpanded(cls.id)}
                        className="p-1 hover:bg-gray-100 rounded"
                      >
                        {cls.expanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                      </button>
                    </div>
                    <button
                      onClick={() => deleteClass(cls.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <label className="text-sm font-medium text-gray-700 whitespace-nowrap">
                      Lab % of Course Grade:
                    </label>
                    <input
                      type="number"
                      value={cls.labWeight}
                      onChange={(e) => updateClassLabWeight(cls.id, e.target.value)}
                      placeholder="e.g., 15"
                      className="w-24 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      step="0.1"
                      min="0"
                      max="100"
                    />
                    <span className="text-sm text-gray-600">%</span>
                  </div>
                </div>

                {cls.expanded && (
                  <div className="p-6">
                    <button
                      onClick={() => addLab(cls.id)}
                      className="mb-4 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2 text-sm font-medium"
                    >
                      <Plus size={18} />
                      Add Lab
                    </button>

                    <div className="space-y-6">
                      {cls.labs.map((lab, labIndex) => {
                        const labWeightSum = lab.components.reduce((sum, c) => sum + parseFloat(c.weight || 0), 0);
                        const labScoreSum = lab.components.reduce((sum, c) => sum + parseFloat(c.score || 0), 0);
                        const labTotal = calculateLabTotal(lab.components);
                        const hasWeightError = labWeightSum === 0;

                        return (
                          <div key={lab.id} className="border border-gray-300 rounded-lg p-4 bg-gray-50">
                            <div className="flex items-center justify-between mb-4">
                              <h3 className="text-lg font-semibold text-gray-800">
                                Lab {labIndex + 1}
                              </h3>
                              <button
                                onClick={() => deleteLab(cls.id, lab.id)}
                                className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>

                            <div className="overflow-x-auto">
                              <table className="w-full text-sm">
                                <thead>
                                  <tr className="border-b border-gray-300">
                                    <th className="text-left py-2 px-2 font-semibold text-gray-700">Component</th>
                                    <th className="text-left py-2 px-2 font-semibold text-gray-700">Weight (pts)</th>
                                    <th className="text-left py-2 px-2 font-semibold text-gray-700">Your Score (pts)</th>
                                    <th className="w-10"></th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {lab.components.map((comp, compIndex) => (
                                    <tr key={compIndex} className="border-b border-gray-200">
                                      <td className="py-2 px-2">
                                        <input
                                          type="text"
                                          value={comp.name}
                                          onChange={(e) => updateComponent(cls.id, lab.id, compIndex, 'name', e.target.value)}
                                          className="w-full px-2 py-1 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-transparent"
                                        />
                                      </td>
                                      <td className="py-2 px-2">
                                        <input
                                          type="number"
                                          value={comp.weight}
                                          onChange={(e) => updateComponent(cls.id, lab.id, compIndex, 'weight', e.target.value)}
                                          className="w-20 px-2 py-1 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-transparent"
                                          step="1"
                                          min="0"
                                        />
                                      </td>
                                      <td className="py-2 px-2">
                                        <input
                                          type="number"
                                          value={comp.score}
                                          onChange={(e) => updateComponent(cls.id, lab.id, compIndex, 'score', e.target.value)}
                                          placeholder="0"
                                          className="w-20 px-2 py-1 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-transparent"
                                          step="0.1"
                                          min="0"
                                        />
                                      </td>
                                      <td className="py-2 px-2">
                                        <button
                                          onClick={() => deleteComponent(cls.id, lab.id, compIndex)}
                                          className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                                        >
                                          <Trash2 size={14} />
                                        </button>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                                <tfoot>
                                  <tr className="border-t-2 border-gray-400 font-semibold">
                                    <td className="py-2 px-2 text-gray-800">Total</td>
                                    <td className="py-2 px-2">
                                      <span className="text-gray-700">
                                        {labWeightSum.toFixed(1)}
                                      </span>
                                    </td>
                                    <td className="py-2 px-2">
                                      <span className="text-gray-700">
                                        {labScoreSum.toFixed(1)}
                                      </span>
                                    </td>
                                    <td></td>
                                  </tr>
                                </tfoot>
                              </table>
                            </div>

                            {hasWeightError && (
                              <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                                <p className="text-sm text-red-700 font-medium">
                                  ⚠ Total weight must be greater than 0
                                </p>
                              </div>
                            )}

                            {labTotal !== null && (
                              <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                                <p className="text-sm text-blue-900">
                                  <span className="font-semibold">Lab Percentage:</span> {labTotal.toFixed(2)}% ({labScoreSum.toFixed(1)}/{labWeightSum.toFixed(1)} points)
                                </p>
                              </div>
                            )}

                            <button
                              onClick={() => addComponent(cls.id, lab.id)}
                              className="mt-3 px-3 py-1 text-sm bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition-colors flex items-center gap-1"
                            >
                              <Plus size={16} />
                              Add Component
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    {cls.labs.length === 0 && (
                      <p className="text-gray-500 text-center py-8">No labs added yet</p>
                    )}
                  </div>
                )}

                <div className="p-6 bg-blue-50 border-t border-blue-100 rounded-b-lg">
                  <div className="space-y-2">
                    {labAvg !== null && (
                      <p className="text-sm text-gray-700">
                        <span className="font-medium">Lab Average:</span> {labAvg.toFixed(2)}%
                      </p>
                    )}
                    {classContribution !== null ? (
                      <p className="text-lg font-semibold text-blue-900">
                        Class Contribution to Course Grade: {classContribution.toFixed(2)}%
                      </p>
                    ) : (
                      <p className="text-sm text-gray-500 italic">
                        Enter lab weight and complete labs to see class contribution
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {classes.length === 0 && (
          <div className="text-center py-16 text-gray-500">
            <p className="text-lg mb-2">No classes added yet</p>
            <p className="text-sm">Click "Add Class" to get started</p>
          </div>
        )}
      </div>
    </div>
  );
}