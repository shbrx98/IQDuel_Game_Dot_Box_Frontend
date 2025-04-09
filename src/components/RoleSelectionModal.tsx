import React, { useState } from "react";
import { motion } from "framer-motion";

export interface RoleSelectionData {
  username: string;
  role: "player" | "referee";
}

interface RoleSelectionModalProps {
  onSubmit: (data: RoleSelectionData) => void;
}

const RoleSelectionModal: React.FC<RoleSelectionModalProps> = ({ onSubmit }) => {
  const [username, setUsername] = useState("");
  const [role, setRole] = useState<"player" | "referee" | "">("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim() && (role === "player" || role === "referee")) {
      onSubmit({ username, role });
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
    >
      <motion.div 
        initial={{ scale: 0.8 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0.8 }}
        className="bg-white p-6 rounded-lg shadow-lg max-w-sm w-full"
      >
        <h2 className="text-xl font-bold text-gray-800 mb-4">ورود به بازی</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-700 mb-1">نام کاربری</label>
            <input 
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3 py-2 border rounded"
              required
            />
          </div>
          <div>
            <label className="block text-gray-700 mb-1">نقش خود را انتخاب کنید</label>
            <select 
              value={role}
              onChange={(e) => setRole(e.target.value as "player" | "referee")}
              className="w-full px-3 py-2 border rounded"
              required
            >
              <option value="">— انتخاب کنید —</option>
              <option value="player">بازیکن</option>
              <option value="referee">داور</option>
            </select>
          </div>
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition-colors"
          >
            ورود به بازی
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default RoleSelectionModal;