import React, { useState, useEffect } from 'react';
import { X, Building2, Save } from 'lucide-react';
import { FranchiseeCentre, CentreStatus } from '../types';
import { AVAILABLE_LEVELS } from '../data/mockFranchisees';

interface AddFranchiseeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (centreData: Omit<FranchiseeCentre, 'id'>, id?: string) => void;
  initialData?: FranchiseeCentre | null;
  availableLevels?: string[];
}

export const AddFranchiseeModal: React.FC<AddFranchiseeModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
  availableLevels = AVAILABLE_LEVELS,
}) => {
  const levelsList = availableLevels && availableLevels.length > 0 ? availableLevels : AVAILABLE_LEVELS;

  const [centreName, setCentreName] = useState('');
  const [password, setPassword] = useState('');
  const [selectedLevels, setSelectedLevels] = useState<string[]>([]);
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [ipAddress, setIpAddress] = useState('');
  const [status, setStatus] = useState<CentreStatus>('Active');
  const [contactPerson, setContactPerson] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (initialData) {
      setCentreName(initialData.centreName);
      setPassword(initialData.password);
      setSelectedLevels(
        initialData.level ? initialData.level.split(',').map((s) => s.trim()) : []
      );
      setEmail(initialData.email);
      setPhoneNumber(initialData.phoneNumber);
      setIpAddress(initialData.ipAddress);
      setStatus(initialData.status);
      setContactPerson(initialData.contactPerson || '');
      setAddress(initialData.address || '');
      setCity(initialData.city || '');
      setState(initialData.state || '');
      setZipCode(initialData.zipCode || '');
    } else {
      // Defaults for new entry
      setCentreName('');
      setPassword('GKIndiatesting9!');
      setSelectedLevels([]);
      setEmail('');
      setPhoneNumber('');
      setIpAddress('');
      setStatus('Active');
      setContactPerson('');
      setAddress('');
      setCity('');
      setState('CA');
      setZipCode('');
    }
    setErrors({});
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const toggleLevel = (level: string) => {
    if (selectedLevels.includes(level)) {
      setSelectedLevels(selectedLevels.filter((l) => l !== level));
    } else {
      setSelectedLevels([...selectedLevels, level]);
    }
  };

  const handleSelectAllLevels = () => {
    if (selectedLevels.length === levelsList.length && levelsList.length > 0) {
      setSelectedLevels([]);
    } else {
      setSelectedLevels([...levelsList]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!centreName.trim()) newErrors.centreName = 'Centre Name is required';
    if (!password.trim()) newErrors.password = 'Password is required';
    if (!email.trim()) newErrors.email = 'Email is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSave(
      {
        centreName: centreName.trim(),
        password: password.trim(),
        level: selectedLevels.join(','),
        email: email.trim(),
        phoneNumber: phoneNumber.trim() || '(510) 000-0000',
        ipAddress: ipAddress.trim() || '127.0.0.1',
        status,
        contactPerson: contactPerson.trim(),
        address: address.trim(),
        city: city.trim(),
        state: state.trim(),
        zipCode: zipCode.trim(),
      },
      initialData?.id
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white rounded-xs shadow-2xl border border-[#b8c2cc] animate-in fade-in zoom-in-95 duration-150 my-8">
        {/* Modal Header */}
        <div className="bg-[#0054a6] text-white px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4" />
            <h3 className="font-semibold text-sm">
              {initialData ? 'Edit Franchisee Centre' : 'Add New Franchisee Centre'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1 rounded hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-[12.5px]">
          {/* Row 1: Centre Name & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[#334155] font-medium mb-1">
                Centre Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={centreName}
                onChange={(e) => setCentreName(e.target.value)}
                placeholder="e.g. West Coast Learning Centre"
                className={`w-full bg-white border px-2.5 py-1.5 rounded-xs focus:outline-none focus:ring-1 focus:ring-[#0054a6] ${
                  errors.centreName ? 'border-red-500' : 'border-[#cbd5e1]'
                }`}
              />
              {errors.centreName && (
                <span className="text-red-500 text-[11px] mt-0.5 block">{errors.centreName}</span>
              )}
            </div>

            <div>
              <label className="block text-[#334155] font-medium mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as CentreStatus)}
                className="w-full bg-white border border-[#cbd5e1] px-2.5 py-1.5 rounded-xs focus:outline-none focus:ring-1 focus:ring-[#0054a6]"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Pending">Pending</option>
              </select>
            </div>
          </div>

          {/* Row 2: Email & Phone Number */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[#334155] font-medium mb-1">
                Email Address <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="centre@missrennu.com"
                className={`w-full bg-white border px-2.5 py-1.5 rounded-xs focus:outline-none focus:ring-1 focus:ring-[#0054a6] ${
                  errors.email ? 'border-red-500' : 'border-[#cbd5e1]'
                }`}
              />
              {errors.email && (
                <span className="text-red-500 text-[11px] mt-0.5 block">{errors.email}</span>
              )}
            </div>

            <div>
              <label className="block text-[#334155] font-medium mb-1">Phone Number</label>
              <input
                type="text"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="(510) 364-4033"
                className="w-full bg-white border border-[#cbd5e1] px-2.5 py-1.5 rounded-xs focus:outline-none focus:ring-1 focus:ring-[#0054a6]"
              />
            </div>
          </div>

          {/* Row 3: Password & IP Address */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[#334155] font-medium mb-1">
                Password <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className={`w-full bg-white border font-mono px-2.5 py-1.5 rounded-xs focus:outline-none focus:ring-1 focus:ring-[#0054a6] ${
                  errors.password ? 'border-red-500' : 'border-[#cbd5e1]'
                }`}
              />
              {errors.password && (
                <span className="text-red-500 text-[11px] mt-0.5 block">{errors.password}</span>
              )}
            </div>

            <div>
              <label className="block text-[#334155] font-medium mb-1">IP Address</label>
              <input
                type="text"
                value={ipAddress}
                onChange={(e) => setIpAddress(e.target.value)}
                placeholder="203.88.141.230"
                className="w-full bg-white border border-[#cbd5e1] font-mono px-2.5 py-1.5 rounded-xs focus:outline-none focus:ring-1 focus:ring-[#0054a6]"
              />
            </div>
          </div>

          {/* Row 4: Assigned Levels / Curricula */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-[#334155] font-medium">
                Assigned Levels & Curriculum Modules
              </label>
              <button
                type="button"
                onClick={handleSelectAllLevels}
                className="text-[11.5px] text-[#0054a6] hover:underline cursor-pointer"
              >
                {selectedLevels.length === levelsList.length && levelsList.length > 0 ? 'Deselect All' : 'Select All'}
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 p-2.5 bg-[#f8fafc] border border-[#e2e8f0] rounded-xs max-h-36 overflow-y-auto">
              {levelsList.map((lvl) => (
                <label
                  key={lvl}
                  className="flex items-center gap-2 cursor-pointer hover:bg-white p-1 rounded-xs transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={selectedLevels.includes(lvl)}
                    onChange={() => toggleLevel(lvl)}
                    className="w-3.5 h-3.5 rounded-xs text-[#0054a6] focus:ring-0"
                  />
                  <span className="text-[12px] text-[#334155]">{lvl}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Row 5: Additional Info (Contact Person, Address) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-[#f1f5f9]">
            <div>
              <label className="block text-[#334155] font-medium mb-1">Contact Person</label>
              <input
                type="text"
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                placeholder="Manager / Director name"
                className="w-full bg-white border border-[#cbd5e1] px-2.5 py-1.5 rounded-xs focus:outline-none focus:ring-1 focus:ring-[#0054a6]"
              />
            </div>
            <div>
              <label className="block text-[#334155] font-medium mb-1">Street Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="44003 Osgood Rd"
                className="w-full bg-white border border-[#cbd5e1] px-2.5 py-1.5 rounded-xs focus:outline-none focus:ring-1 focus:ring-[#0054a6]"
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#e2e8f0]">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 border border-[#ced4da] text-[#495057] hover:bg-gray-100 rounded-xs transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-4 py-1.5 bg-[#0054a6] hover:bg-[#004285] text-white font-medium rounded-xs transition-colors shadow-xs"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{initialData ? 'Update Centre' : 'Save Centre'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
