import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  ChevronDown,
  X,
  Search,
  ArrowLeftCircle,
  RefreshCw,
  Eye,
  EyeOff,
  Building,
} from 'lucide-react';
import { Instructor, FranchiseeCentre, CentreStatus, LoginMethod, GeolocationData } from '../../types';
import { AVAILABLE_LEVELS } from '../../data/mockFranchisees';
import { GeofencingMapPicker } from '../GeofencingMapPicker';
import { MultiSelectDropdown } from '../common/MultiSelectDropdown';
import { DeleteConfirmModal } from '../modals/DeleteConfirmModal';

interface UpdateInstructorViewProps {
  instructor: Instructor;
  franchisees: FranchiseeCentre[];
  availableLevels?: string[];
  onUpdate: (
    instructorData: Omit<Instructor, 'id'>,
    id: string,
    postAction: 'list' | 'stay'
  ) => void;
  onDelete: (id: string) => void;
  onCancel: () => void;
}

const DEFAULT_GEO: GeolocationData = {
  latitude: 37.775922,
  longitude: -122.412415,
  radius: 50,
  address: '1234, Howard Street, West SoMa, Civic Center, South of Market, San Francisco, California, 94103, United States',
};

export const UpdateInstructorView: React.FC<UpdateInstructorViewProps> = ({
  instructor,
  franchisees,
  availableLevels = AVAILABLE_LEVELS,
  onUpdate,
  onDelete,
  onCancel,
}) => {
  // Parse initial levels
  const initialLevels = instructor.level
    ? instructor.level.split(',').map((l) => l.trim()).filter(Boolean)
    : [];

  // Form State
  const [fullName, setFullName] = useState(instructor.fullName || '');
  const [email, setEmail] = useState(instructor.email || '');
  const [username, setUsername] = useState(
    instructor.username || (instructor.email ? instructor.email.split('@')[0] : '')
  );
  const [password, setPassword] = useState(instructor.password || '••••••••••');
  const [showPassword, setShowPassword] = useState(false);

  // Franchise Selection
  const [selectedFranchiseId, setSelectedFranchiseId] = useState<string>(
    instructor.franchiseId || (franchisees.length > 0 ? franchisees[0].id : '')
  );

  // Levels Multi-select State
  const [selectedLevels, setSelectedLevels] = useState<string[]>(initialLevels);
  const [isLevelsOpen, setIsLevelsOpen] = useState(false);
  const [levelSearch, setLevelSearch] = useState('');
  const levelsRef = useRef<HTMLDivElement>(null);

  // Login Method: 'ip' | 'geofencing'
  const [loginMethod, setLoginMethod] = useState<LoginMethod>(
    instructor.loginMethod || (instructor.geolocation ? 'geofencing' : 'ip')
  );
  const [ipAddress, setIpAddress] = useState(instructor.ipAddress || '');
  const [geolocation, setGeolocation] = useState<GeolocationData>(
    instructor.geolocation || DEFAULT_GEO
  );

  // Optional fields
  const [phoneNumber, setPhoneNumber] = useState(instructor.phoneNumber || '');
  const [address, setAddress] = useState(instructor.address || '');
  const [status, setStatus] = useState<CentreStatus>(instructor.status || 'Active');

  // Radio option: List | Stay (default: Stay)
  const [postAction, setPostAction] = useState<'list' | 'stay'>('stay');

  // Errors state
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Get currently selected franchise
  const currentFranchise =
    franchisees.find((f) => f.id === selectedFranchiseId) || franchisees[0];

  // Franchise options sorted alphabetically
  const franchiseOptions = useMemo(() => {
    return [...franchisees]
      .sort((a, b) => a.centreName.localeCompare(b.centreName))
      .map((f) => ({
        id: f.id,
        label: `${f.centreName} (${f.email})`,
      }));
  }, [franchisees]);

  // Close levels dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (levelsRef.current && !levelsRef.current.contains(event.target as Node)) {
        setIsLevelsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const activeLevels = useMemo(() => {
    if (currentFranchise?.level) {
      const parsed = currentFranchise.level.split(',').map((l) => l.trim()).filter(Boolean);
      if (parsed.length > 0) return parsed;
    }
    return availableLevels && availableLevels.length > 0 ? availableLevels : AVAILABLE_LEVELS;
  }, [currentFranchise, availableLevels]);

  const toggleLevel = (lvl: string) => {
    if (selectedLevels.includes(lvl)) {
      setSelectedLevels(selectedLevels.filter((l) => l !== lvl));
    } else {
      setSelectedLevels([...selectedLevels, lvl]);
    }
  };

  const handleSelectAllLevels = () => {
    if (selectedLevels.length === activeLevels.length && activeLevels.length > 0) {
      setSelectedLevels([]);
    } else {
      setSelectedLevels([...activeLevels]);
    }
  };

  const filteredLevels = activeLevels.filter((lvl) =>
    lvl.toLowerCase().includes(levelSearch.toLowerCase().trim())
  );

  // Inherit Geolocation from Franchise
  const handleInheritFromFranchise = () => {
    if (!currentFranchise) return;
    const franchiseName = currentFranchise.centreName;
    const franchiseAddr =
      currentFranchise.address ||
      `${currentFranchise.city || ''}, ${currentFranchise.state || ''}`;

    setGeolocation((prev) => ({
      ...prev,
      address: franchiseAddr
        ? `${franchiseName} - ${franchiseAddr}`
        : `${franchiseName}, California, United States`,
    }));

    if (currentFranchise.ipAddress && loginMethod === 'ip') {
      setIpAddress(currentFranchise.ipAddress);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!fullName.trim()) newErrors.fullName = 'Full Name is required';
    if (!email.trim()) newErrors.email = 'Email is required';
    if (!username.trim()) newErrors.username = 'Username is required';
    if (!password.trim()) newErrors.password = 'Password is required';
    if (!selectedFranchiseId) newErrors.franchise = 'Please select a franchise';
    if (selectedLevels.length === 0)
      newErrors.level = 'Please select at least one curriculum level';

    if (loginMethod === 'ip') {
      if (!ipAddress.trim()) newErrors.ipAddress = 'IP Address is required for IP login';
    } else {
      if (!geolocation.latitude || !geolocation.longitude) {
        newErrors.geolocation = 'Valid geofencing coordinates are required';
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onUpdate(
      {
        fullName: fullName.trim(),
        email: email.trim(),
        username: username.trim() || email.split('@')[0],
        password: password.trim(),
        franchiseId: currentFranchise?.id || selectedFranchiseId,
        franchiseName: currentFranchise?.centreName || instructor.franchiseName,
        franchiseEmail: currentFranchise?.email || instructor.franchiseEmail,
        level: selectedLevels.join(', '),
        phoneNumber: phoneNumber.trim(),
        loginMethod,
        ipAddress: loginMethod === 'ip' ? ipAddress.trim() : undefined,
        geolocation: loginMethod === 'geofencing' ? geolocation : undefined,
        address: address.trim(),
        status,
        createdAt: instructor.createdAt,
      },
      instructor.id,
      postAction
    );
  };

  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const handleDelete = () => {
    setShowDeleteModal(true);
  };

  return (
    <div className="space-y-3 animate-in fade-in duration-150">
      {/* Breadcrumb Header Row */}
      <div className="flex items-center justify-between">
        <h1 className="text-[#004f9e] font-bold text-[16.5px] tracking-tight">
          Update :: Instructor Management
        </h1>
        <button
          onClick={onCancel}
          className="text-gray-500 hover:text-[#0054a6] transition-colors p-1 rounded-full hover:bg-black/5"
          title="Return to Instructor Listing"
          type="button"
        >
          <ArrowLeftCircle className="w-6 h-6" />
        </button>
      </div>

      {/* Main Form Box matching exact Miss Rennu admin style */}
      <div className="bg-white border border-[#d2d8df] rounded-xs p-6 sm:p-8 shadow-2xs">
        <form onSubmit={handleSubmit} className="space-y-4 max-w-4xl text-[13px]">
          {/* 1. Full Name * */}
          <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-2 sm:gap-4">
            <label className="sm:col-span-3 text-[#333333] font-medium">
              Full Name <span className="text-red-500">*</span>
            </label>
            <div className="sm:col-span-9">
              <input
                type="text"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (errors.fullName) setErrors({ ...errors, fullName: '' });
                }}
                className={`w-full px-3 py-1.5 text-xs bg-white border ${
                  errors.fullName ? 'border-red-500' : 'border-[#cbd5e1]'
                } rounded-xs focus:outline-hidden focus:border-[#0054a6] focus:ring-1 focus:ring-[#0054a6] transition-colors text-[#1e293b] font-medium`}
              />
              {errors.fullName && (
                <p className="text-[11px] text-red-500 mt-1">{errors.fullName}</p>
              )}
            </div>
          </div>

          {/* 2. Email * */}
          <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-2 sm:gap-4">
            <label className="sm:col-span-3 text-[#333333] font-medium">
              Email <span className="text-red-500">*</span>
            </label>
            <div className="sm:col-span-9">
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors({ ...errors, email: '' });
                }}
                className={`w-full px-3 py-1.5 text-xs bg-white border ${
                  errors.email ? 'border-red-500' : 'border-[#cbd5e1]'
                } rounded-xs focus:outline-hidden focus:border-[#0054a6] focus:ring-1 focus:ring-[#0054a6] transition-colors text-[#1e293b]`}
              />
              {errors.email && (
                <p className="text-[11px] text-red-500 mt-1">{errors.email}</p>
              )}
            </div>
          </div>

          {/* 3. Username * */}
          <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-2 sm:gap-4">
            <label className="sm:col-span-3 text-[#333333] font-medium">
              Username <span className="text-red-500">*</span>
            </label>
            <div className="sm:col-span-9">
              <input
                type="text"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (errors.username) setErrors({ ...errors, username: '' });
                }}
                className={`w-full px-3 py-1.5 text-xs bg-white border ${
                  errors.username ? 'border-red-500' : 'border-[#cbd5e1]'
                } rounded-xs focus:outline-hidden focus:border-[#0054a6] focus:ring-1 focus:ring-[#0054a6] transition-colors text-[#1e293b]`}
                placeholder="e.g. sarah.jenkins"
              />
              {errors.username && (
                <p className="text-[11px] text-red-500 mt-1">{errors.username}</p>
              )}
            </div>
          </div>

          {/* 4. Franchise (Name and Email) * */}
          <div className="grid grid-cols-1 sm:grid-cols-12 items-start sm:items-center gap-2 sm:gap-4">
            <label className="sm:col-span-3 text-[#333333] font-medium">
              Franchise <span className="text-red-500">*</span>
            </label>
            <div className="sm:col-span-9 space-y-1">
              <MultiSelectDropdown
                options={franchiseOptions}
                selectedIds={selectedFranchiseId ? [selectedFranchiseId] : []}
                onChange={(ids) => {
                  setSelectedFranchiseId(ids[0] || '');
                  if (errors.franchise) setErrors({ ...errors, franchise: '' });
                }}
                placeholder="-- Select Franchise --"
                isMulti={false}
                hasError={!!errors.franchise}
              />
              {errors.franchise && (
                <p className="text-[11px] text-red-500 mt-1">{errors.franchise}</p>
              )}
            </div>
          </div>

          {/* 4. Password * */}
          <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-2 sm:gap-4">
            <label className="sm:col-span-3 text-[#333333] font-medium">
              Password <span className="text-red-500">*</span>
            </label>
            <div className="sm:col-span-9">
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors({ ...errors, password: '' });
                  }}
                  className={`w-full pl-3 pr-8 py-1.5 text-xs bg-white border ${
                    errors.password ? 'border-red-500' : 'border-[#cbd5e1]'
                  } rounded-xs focus:outline-hidden focus:border-[#0054a6] focus:ring-1 focus:ring-[#0054a6] font-mono tracking-wider transition-colors`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-2 text-gray-400 hover:text-gray-600 cursor-pointer"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="w-3.5 h-3.5" />
                  ) : (
                    <Eye className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-[11px] text-red-500 mt-1">{errors.password}</p>
              )}
            </div>
          </div>

          {/* 5. Level * */}
          <div className="grid grid-cols-1 sm:grid-cols-12 items-start sm:items-center gap-2 sm:gap-4">
            <label className="sm:col-span-3 text-[#333333] font-medium">
              Level <span className="text-red-500">*</span>
            </label>
            <div className="sm:col-span-9 relative" ref={levelsRef}>
              <div
                onClick={() => setIsLevelsOpen(!isLevelsOpen)}
                className={`w-full min-h-[32px] px-3 py-1.5 text-xs bg-white border ${
                  errors.level ? 'border-red-500' : 'border-[#cbd5e1]'
                } rounded-xs cursor-pointer flex items-center justify-between gap-2 focus:outline-hidden hover:border-[#94a3b8] transition-colors`}
              >
                <div className="truncate text-gray-800 font-normal">
                  {selectedLevels.length === 0 ? (
                    <span className="text-gray-400">-- Select Curriculum Levels --</span>
                  ) : (
                    <span>{selectedLevels.join(', ')}</span>
                  )}
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-gray-500 shrink-0" />
              </div>

              {/* Levels Dropdown Popover */}
              {isLevelsOpen && (
                <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-[#cbd5e1] rounded-xs shadow-lg z-50 p-2 space-y-2 max-h-64 overflow-y-auto animate-in fade-in duration-100">
                  <div className="flex items-center justify-between gap-2 border-b border-[#e2e8f0] pb-2">
                    <div className="relative flex-1">
                      <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2 top-2" />
                      <input
                        type="text"
                        placeholder="Search levels..."
                        value={levelSearch}
                        onChange={(e) => setLevelSearch(e.target.value)}
                        className="w-full pl-7 pr-2 py-1 text-xs border border-[#cbd5e1] rounded-xs focus:outline-hidden focus:border-[#0054a6]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleSelectAllLevels}
                      className="text-[11px] text-[#0054a6] hover:underline font-medium shrink-0 px-1 cursor-pointer"
                    >
                      {selectedLevels.length === activeLevels.length && activeLevels.length > 0
                        ? 'Deselect All'
                        : 'Select All'}
                    </button>
                  </div>

                  <div className="space-y-1 max-h-44 overflow-y-auto pr-1">
                    {filteredLevels.map((lvl) => {
                      const isSelected = selectedLevels.includes(lvl);
                      return (
                        <label
                          key={lvl}
                          className="flex items-center gap-2 p-1.5 hover:bg-[#f1f5f9] rounded-xs cursor-pointer text-xs"
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleLevel(lvl)}
                            className="rounded-xs text-[#0054a6] focus:ring-0 w-3.5 h-3.5 cursor-pointer"
                          />
                          <span
                            className={
                              isSelected ? 'font-semibold text-[#0054a6]' : 'text-gray-700'
                            }
                          >
                            {lvl}
                          </span>
                        </label>
                      );
                    })}
                    {filteredLevels.length === 0 && (
                      <div className="text-center py-2 text-xs text-gray-400">
                        No matching levels found
                      </div>
                    )}
                  </div>
                </div>
              )}
              {errors.level && (
                <p className="text-[11px] text-red-500 mt-1">{errors.level}</p>
              )}
            </div>
          </div>

          {/* 6. Login Method Selection (IP Address vs Geofencing) * */}
          <div className="grid grid-cols-1 sm:grid-cols-12 items-start gap-2 sm:gap-4 pt-1">
            <label className="sm:col-span-3 text-[#333333] font-medium pt-1">
              Login Method <span className="text-red-500">*</span>
            </label>
            <div className="sm:col-span-9 space-y-3">
              {/* Radio options: IP Address | Geofencing */}
              <div className="flex items-center gap-6 text-xs text-[#1e293b]">
                <label className="flex items-center gap-2 cursor-pointer font-medium">
                  <input
                    type="radio"
                    name="loginMethod"
                    value="ip"
                    checked={loginMethod === 'ip'}
                    onChange={() => {
                      setLoginMethod('ip');
                      if (errors.ipAddress) setErrors({ ...errors, ipAddress: '' });
                    }}
                    className="text-[#0054a6] focus:ring-0 cursor-pointer"
                  />
                  <span>IP Address</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer font-medium">
                  <input
                    type="radio"
                    name="loginMethod"
                    value="geofencing"
                    checked={loginMethod === 'geofencing'}
                    onChange={() => {
                      setLoginMethod('geofencing');
                      if (errors.geolocation) setErrors({ ...errors, geolocation: '' });
                    }}
                    className="text-[#0054a6] focus:ring-0 cursor-pointer"
                  />
                  <span>Geofencing</span>
                </label>
              </div>

              {/* Conditional Form Element based on Login Method */}
              {loginMethod === 'ip' ? (
                <div className="space-y-1 pt-1 bg-[#f8fafc] border border-[#e2e8f0] p-3.5 rounded-xs">
                  <label className="block text-xs font-medium text-[#333]">
                    IP Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={ipAddress}
                    onChange={(e) => {
                      setIpAddress(e.target.value);
                      if (errors.ipAddress) setErrors({ ...errors, ipAddress: '' });
                    }}
                    className={`w-full px-3 py-1.5 text-xs bg-white border ${
                      errors.ipAddress ? 'border-red-500' : 'border-[#cbd5e1]'
                    } rounded-xs focus:outline-hidden focus:border-[#0054a6] focus:ring-1 focus:ring-[#0054a6] font-mono`}
                    placeholder="e.g. 192.168.1.50 or 172.56.21.90"
                  />
                  {errors.ipAddress && (
                    <p className="text-[11px] text-red-500 mt-1">{errors.ipAddress}</p>
                  )}
                  <p className="text-[11px] text-gray-500">
                    Instructors will only be permitted to authenticate and access levels when connecting from this IP.
                  </p>
                </div>
              ) : (
                /* Geofencing Area component matching screenshot */
                <div className="pt-1 bg-[#f8fafc] border border-[#e2e8f0] p-3.5 rounded-xs">
                  <GeofencingMapPicker
                    geolocation={geolocation}
                    onChange={(geo) => {
                      setGeolocation(geo);
                      if (errors.geolocation) setErrors({ ...errors, geolocation: '' });
                    }}
                    onInheritFromFranchise={handleInheritFromFranchise}
                    franchiseName={currentFranchise?.centreName}
                  />
                  {errors.geolocation && (
                    <p className="text-[11px] text-red-500 mt-1">{errors.geolocation}</p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* 7. Phone Number (Optional) */}
          <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-2 sm:gap-4">
            <label className="sm:col-span-3 text-[#333333] font-medium">
              Phone Number
            </label>
            <div className="sm:col-span-9">
              <input
                type="text"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full px-3 py-1.5 text-xs bg-white border border-[#cbd5e1] rounded-xs focus:outline-hidden focus:border-[#0054a6] focus:ring-1 focus:ring-[#0054a6] text-[#1e293b] transition-colors"
              />
            </div>
          </div>

          {/* 8. Address (Optional) */}
          <div className="grid grid-cols-1 sm:grid-cols-12 items-start gap-2 sm:gap-4">
            <label className="sm:col-span-3 text-[#333333] font-medium pt-1.5">
              Address
            </label>
            <div className="sm:col-span-9">
              <textarea
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3 py-1.5 text-xs bg-white border border-[#cbd5e1] rounded-xs focus:outline-hidden focus:border-[#0054a6] focus:ring-1 focus:ring-[#0054a6] text-[#1e293b] transition-colors"
              />
            </div>
          </div>

          {/* 9. Status */}
          <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-2 sm:gap-4">
            <label className="sm:col-span-3 text-[#333333] font-medium">Status</label>
            <div className="sm:col-span-9">
              <div className="relative flex items-center">
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as CentreStatus)}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-[#cbd5e1] rounded-xs focus:outline-hidden focus:border-[#0054a6] focus:ring-1 focus:ring-[#0054a6] appearance-none pr-12 text-gray-800 transition-colors"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Pending">Pending</option>
                </select>
                <div className="absolute right-2.5 flex items-center gap-1.5 text-gray-500 pointer-events-none">
                  <X className="w-3.5 h-3.5 text-gray-400" />
                  <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
                </div>
              </div>
            </div>
          </div>

          {/* Post Action Radios: List | Stay (default: Stay) */}
          <div className="pt-6 sm:pl-[25%] flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="flex items-center gap-4 text-xs text-gray-700">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="postAction"
                  value="list"
                  checked={postAction === 'list'}
                  onChange={() => setPostAction('list')}
                  className="text-[#0054a6] focus:ring-0 cursor-pointer"
                />
                <span>List</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="postAction"
                  value="stay"
                  checked={postAction === 'stay'}
                  onChange={() => setPostAction('stay')}
                  className="text-[#0054a6] focus:ring-0 cursor-pointer"
                />
                <span>Stay</span>
              </label>
            </div>
          </div>

          {/* Action Buttons: Update, Delete & Discard */}
          <div className="pt-2 sm:pl-[25%] flex items-center gap-3">
            <button
              type="submit"
              className="px-6 py-1.5 bg-[#0054a6] hover:bg-[#004285] text-white font-medium text-xs rounded-xs shadow-2xs transition-colors cursor-pointer"
            >
              Update
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="px-6 py-1.5 bg-white hover:bg-red-50 text-red-600 border border-red-400 hover:border-red-600 font-medium text-xs rounded-xs transition-colors cursor-pointer"
            >
              Delete
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-1.5 bg-white hover:bg-blue-50 text-[#0054a6] border border-[#0054a6] font-medium text-xs rounded-xs transition-colors cursor-pointer"
            >
              Discard
            </button>
          </div>
        </form>
      </div>

      <DeleteConfirmModal
        isOpen={showDeleteModal}
        title="Delete Instructor"
        message={`Are you sure you want to delete instructor "${instructor.fullName}"? This action cannot be undone.`}
        onConfirm={() => {
          setShowDeleteModal(false);
          onDelete(instructor.id);
        }}
        onCancel={() => setShowDeleteModal(false)}
      />
    </div>
  );
};
