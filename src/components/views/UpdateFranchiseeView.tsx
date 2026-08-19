import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Lock,
  ChevronDown,
  X,
  Check,
  Search,
  ArrowLeftCircle,
  Trash2,
  Eye,
  EyeOff,
} from 'lucide-react';
import { FranchiseeCentre, CentreStatus, LoginMethod, GeolocationData } from '../../types';
import { AVAILABLE_LEVELS } from '../../data/mockFranchisees';
import { DeleteConfirmModal } from '../modals/DeleteConfirmModal';
import { GeofencingMapPicker } from '../GeofencingMapPicker';

interface UpdateFranchiseeViewProps {
  centre: FranchiseeCentre;
  onUpdate: (
    centreData: Omit<FranchiseeCentre, 'id'>,
    id: string,
    postAction: 'list' | 'stay'
  ) => void;
  onDelete: (id: string) => void;
  onCancel: () => void;
  availableLevels?: string[];
}

// Default Geofencing coordinates (San Francisco / Bay Area)
const DEFAULT_GEO: GeolocationData = {
  latitude: 37.775922,
  longitude: -122.412415,
  radius: 50,
  address: '1234, Howard Street, West SoMa, Civic Center, South of Market, San Francisco, California, 94103, United States',
};

export const UpdateFranchiseeView: React.FC<UpdateFranchiseeViewProps> = ({
  centre,
  onUpdate,
  onDelete,
  onCancel,
  availableLevels = AVAILABLE_LEVELS,
}) => {
  // Parse initial levels from comma-separated string
  const initialLevels = centre.level
    ? centre.level.split(',').map((l) => l.trim()).filter(Boolean)
    : [];

  // Effective list of current curriculum levels
  const levelsList = useMemo(() => {
    return availableLevels && availableLevels.length > 0 ? availableLevels : AVAILABLE_LEVELS;
  }, [availableLevels]);

  // Form State
  const [centreName, setCentreName] = useState(centre.centreName || '');
  const [phoneNumber, setPhoneNumber] = useState(centre.phoneNumber || '');
  const [email, setEmail] = useState(centre.email || '');
  const [password, setPassword] = useState(centre.password || '••••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedLevels, setSelectedLevels] = useState<string[]>(initialLevels);

  // Login Method: 'ip' | 'geofencing'
  const [loginMethod, setLoginMethod] = useState<LoginMethod>(
    centre.loginMethod || (centre.geolocation || centre.latitude ? 'geofencing' : 'ip')
  );
  const [ipAddress, setIpAddress] = useState(centre.ipAddress || '');
  const [geolocation, setGeolocation] = useState<GeolocationData>(
    centre.geolocation ||
      (centre.latitude && centre.longitude
        ? {
            latitude: centre.latitude,
            longitude: centre.longitude,
            radius: centre.radius || 50,
            address: centre.address || '',
          }
        : DEFAULT_GEO)
  );

  const [address, setAddress] = useState(centre.address || '');
  const [status, setStatus] = useState<CentreStatus>(centre.status || 'Active');

  // Radio option: List | Stay (default: Stay)
  const [postAction, setPostAction] = useState<'list' | 'stay'>('stay');

  // Multi-level Dropdown State
  const [isLevelsOpen, setIsLevelsOpen] = useState(false);
  const [levelSearch, setLevelSearch] = useState('');
  const levelsRef = useRef<HTMLDivElement>(null);

  // Errors state
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Close levels dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        levelsRef.current &&
        !levelsRef.current.contains(event.target as Node)
      ) {
        setIsLevelsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleLevel = (lvl: string) => {
    if (selectedLevels.includes(lvl)) {
      setSelectedLevels(selectedLevels.filter((l) => l !== lvl));
    } else {
      setSelectedLevels([...selectedLevels, lvl]);
    }
  };

  const handleSelectAllLevels = () => {
    if (selectedLevels.length === levelsList.length && levelsList.length > 0) {
      setSelectedLevels([]);
    } else {
      setSelectedLevels([...levelsList]);
    }
  };

  const filteredLevels = levelsList.filter((lvl) =>
    lvl.toLowerCase().includes(levelSearch.toLowerCase().trim())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!centreName.trim()) newErrors.centreName = 'Center Name is required';
    if (!phoneNumber.trim()) newErrors.phoneNumber = 'Phone Number is required';
    if (!email.trim()) newErrors.email = 'Email is required';
    if (!password.trim()) newErrors.password = 'Password is required';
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
        centreName: centreName.trim(),
        password: password.trim(),
        level: selectedLevels.join(', '),
        email: email.trim(),
        phoneNumber: phoneNumber.trim(),
        loginMethod,
        ipAddress: loginMethod === 'ip' ? ipAddress.trim() : (geolocation.address || ''),
        geolocation: loginMethod === 'geofencing' ? geolocation : undefined,
        latitude: loginMethod === 'geofencing' ? geolocation.latitude : undefined,
        longitude: loginMethod === 'geofencing' ? geolocation.longitude : undefined,
        radius: loginMethod === 'geofencing' ? geolocation.radius : undefined,
        status,
        address: address.trim(),
        contactPerson: centre.contactPerson,
        city: centre.city,
        state: centre.state,
        zipCode: centre.zipCode,
        createdAt: centre.createdAt,
      },
      centre.id,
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
          Update :: Franchisee Management
        </h1>
        <button
          onClick={onCancel}
          className="text-gray-500 hover:text-[#0054a6] transition-colors p-1 rounded-full hover:bg-black/5"
          title="Return to Franchisee Listing"
          type="button"
        >
          <ArrowLeftCircle className="w-6 h-6" />
        </button>
      </div>

      {/* Main Form Box matching screenshot 2 */}
      <div className="bg-white border border-[#d2d8df] rounded-xs p-6 sm:p-8 shadow-2xs">
        <form onSubmit={handleSubmit} className="space-y-4 max-w-4xl text-[13px]">
          {/* 1. Center Name * */}
          <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-2 sm:gap-4">
            <label className="sm:col-span-3 text-[#333333] font-medium">
              Center Name <span className="text-red-500">*</span>
            </label>
            <div className="sm:col-span-9">
              <input
                type="text"
                value={centreName}
                onChange={(e) => {
                  setCentreName(e.target.value);
                  if (errors.centreName) setErrors({ ...errors, centreName: '' });
                }}
                className={`w-full px-3 py-1.5 text-xs bg-white border ${
                  errors.centreName ? 'border-red-500' : 'border-[#cbd5e1]'
                } rounded-xs focus:outline-hidden focus:border-[#0054a6] focus:ring-1 focus:ring-[#0054a6] text-[#1e293b] font-medium transition-colors`}
                placeholder=""
              />
              {errors.centreName && (
                <p className="text-[11px] text-red-500 mt-1">{errors.centreName}</p>
              )}
            </div>
          </div>

          {/* 2. Phone Number * */}
          <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-2 sm:gap-4">
            <label className="sm:col-span-3 text-[#333333] font-medium">
              Phone Number <span className="text-red-500">*</span>
            </label>
            <div className="sm:col-span-9">
              <input
                type="text"
                value={phoneNumber}
                onChange={(e) => {
                  setPhoneNumber(e.target.value);
                  if (errors.phoneNumber) setErrors({ ...errors, phoneNumber: '' });
                }}
                className={`w-full px-3 py-1.5 text-xs bg-white border ${
                  errors.phoneNumber ? 'border-red-500' : 'border-[#cbd5e1]'
                } rounded-xs focus:outline-hidden focus:border-[#0054a6] focus:ring-1 focus:ring-[#0054a6] text-[#1e293b] transition-colors`}
                placeholder=""
              />
              {errors.phoneNumber && (
                <p className="text-[11px] text-red-500 mt-1">{errors.phoneNumber}</p>
              )}
            </div>
          </div>

          {/* 3. Email * */}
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
                } rounded-xs focus:outline-hidden focus:border-[#0054a6] focus:ring-1 focus:ring-[#0054a6] text-[#1e293b] transition-colors`}
                placeholder=""
              />
              {errors.email && (
                <p className="text-[11px] text-red-500 mt-1">{errors.email}</p>
              )}
            </div>
          </div>

          {/* 4. Password * */}
          <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-2 sm:gap-4">
            <label className="sm:col-span-3 text-[#333333] font-medium">
              Password <span className="text-red-500">*</span>
            </label>
            <div className="sm:col-span-9">
              <div className="relative flex items-center">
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
                  placeholder=""
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 text-gray-400 hover:text-gray-600 cursor-pointer"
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

          {/* 5. Levels * */}
          <div className="grid grid-cols-1 sm:grid-cols-12 items-start sm:items-center gap-2 sm:gap-4">
            <label className="sm:col-span-3 text-[#333333] font-medium">
              Levels <span className="text-red-500">*</span>
            </label>
            <div className="sm:col-span-9 relative" ref={levelsRef}>
              {/* Dropdown Input Selector */}
              <div
                onClick={() => setIsLevelsOpen(!isLevelsOpen)}
                className={`w-full min-h-[34px] px-3 py-1.5 text-xs bg-white border ${
                  errors.level ? 'border-red-500' : 'border-[#cbd5e1]'
                } rounded-xs cursor-pointer flex items-center justify-between gap-2 focus:outline-hidden hover:border-[#94a3b8] transition-colors shadow-2xs`}
              >
                <div className="truncate text-gray-800 font-normal flex-1">
                  {selectedLevels.length === 0 ? (
                    <span className="text-gray-400">-- Select Curriculum Levels --</span>
                  ) : (
                    <div className="flex flex-wrap gap-1 items-center">
                      <span className="inline-flex items-center gap-1 bg-[#e8f0f8] text-[#0054a6] px-1.5 py-0.5 rounded text-[11px] font-medium border border-[#b9d5ee]">
                        {selectedLevels.length} Level{selectedLevels.length > 1 ? 's' : ''} Selected
                      </span>
                      <span className="truncate text-gray-700 text-xs">
                        {selectedLevels.join(', ')}
                      </span>
                    </div>
                  )}
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-gray-500 shrink-0" />
              </div>

              {/* Levels Dropdown Popover */}
              {isLevelsOpen && (
                <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-[#cbd5e1] rounded-xs shadow-xl z-50 p-2.5 space-y-2 max-h-72 overflow-y-auto animate-in fade-in duration-100">
                  {/* Search and Bulk Toggle Header */}
                  <div className="flex items-center justify-between gap-2 border-b border-[#e2e8f0] pb-2">
                    <div className="relative flex-1">
                      <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2" />
                      <input
                        type="text"
                        placeholder="Search curriculum levels..."
                        value={levelSearch}
                        onChange={(e) => setLevelSearch(e.target.value)}
                        className="w-full pl-8 pr-2 py-1 text-xs border border-[#cbd5e1] rounded-xs focus:outline-hidden focus:border-[#0054a6] focus:ring-1 focus:ring-[#0054a6]"
                        autoFocus
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleSelectAllLevels}
                      className="text-[11.5px] text-[#0054a6] hover:underline font-semibold shrink-0 px-1.5 py-0.5 rounded hover:bg-[#e8f0f8] transition-colors cursor-pointer"
                    >
                      {selectedLevels.length === levelsList.length && levelsList.length > 0
                        ? 'Deselect All'
                        : 'Select All'}
                    </button>
                  </div>

                  {/* Level Counter and Quick Summary */}
                  <div className="flex items-center justify-between text-[11px] text-gray-500 px-1">
                    <span>Current Curriculum Levels ({levelsList.length})</span>
                    {selectedLevels.length > 0 && (
                      <span className="text-[#0054a6] font-medium">{selectedLevels.length} active</span>
                    )}
                  </div>

                  {/* Level Checkbox List */}
                  <div className="space-y-1 max-h-48 overflow-y-auto pr-1 divide-y divide-gray-50">
                    {filteredLevels.map((lvl) => {
                      const isSelected = selectedLevels.includes(lvl);
                      return (
                        <label
                          key={lvl}
                          className={`flex items-center justify-between gap-2 p-1.5 rounded-xs cursor-pointer text-xs transition-colors ${
                            isSelected ? 'bg-[#f0f7fc] text-[#0054a6]' : 'hover:bg-[#f8fafc] text-gray-700'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleLevel(lvl)}
                              className="rounded-xs text-[#0054a6] focus:ring-0 w-3.5 h-3.5 cursor-pointer accent-[#0054a6]"
                            />
                            <span className={isSelected ? 'font-semibold text-[#0054a6]' : 'text-gray-700'}>
                              {lvl}
                            </span>
                          </div>
                          {isSelected && (
                            <Check className="w-3.5 h-3.5 text-[#0054a6] shrink-0" />
                          )}
                        </label>
                      );
                    })}
                    {filteredLevels.length === 0 && (
                      <div className="text-center py-4 text-xs text-gray-400">
                        No matching current levels found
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
                    name="updateLoginMethod"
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
                    name="updateLoginMethod"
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
                    Franchisee centres will only be permitted to authenticate and access portal when connecting from this IP.
                  </p>
                </div>
              ) : (
                <div className="pt-1 bg-[#f8fafc] border border-[#e2e8f0] p-3.5 rounded-xs">
                  <GeofencingMapPicker
                    geolocation={geolocation}
                    onChange={(geo) => {
                      setGeolocation(geo);
                      if (errors.geolocation) setErrors({ ...errors, geolocation: '' });
                    }}
                  />
                  {errors.geolocation && (
                    <p className="text-[11px] text-red-500 mt-1">{errors.geolocation}</p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* 7. Address */}
          <div className="grid grid-cols-1 sm:grid-cols-12 items-start gap-2 sm:gap-4">
            <label className="sm:col-span-3 text-[#333333] font-medium pt-1.5">
              Address
            </label>
            <div className="sm:col-span-9">
              <textarea
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3 py-1.5 text-xs bg-white border border-[#cbd5e1] rounded-xs focus:outline-hidden focus:border-[#0054a6] focus:ring-1 focus:ring-[#0054a6] text-[#1e293b] transition-colors"
                placeholder=""
              />
            </div>
          </div>

          {/* 8. Status */}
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

          {/* Form Action Controls Row matching Screenshot 2 */}
          <div className="pt-6 sm:pl-[25%] flex flex-col sm:flex-row items-start sm:items-center gap-4">
            {/* Post-action Radio Buttons: List | Stay (default: Stay) */}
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

          {/* Action Buttons: Update, Delete & Discard matching Screenshot 2 */}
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
        title="Delete Franchisee Centre"
        message={`Are you sure you want to delete franchisee centre "${centre.centreName}"? This action cannot be undone.`}
        onConfirm={() => {
          setShowDeleteModal(false);
          onDelete(centre.id);
        }}
        onCancel={() => setShowDeleteModal(false)}
      />
    </div>
  );
};
