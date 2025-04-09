import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ChevronUp } from "lucide-react";
import Image from "next/image";
import { ParticlesBackground } from "./ParticlesBackground";
import Link from "next/link";

export default function GamingUI() {
  const [isOpen, setIsOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Scroll to top functionality
  const handleScroll = useCallback(() => {
    setShowScrollTop(window.scrollY > 400);
  }, []);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  const games = [
    {
      title: "نقطه خط",
      description: "بازی ساده ایه به نظر میاد؟! اما بردنش نیاز به استراتژی دقیقی داره",
      image: "/images/games/dot-line/dot-line.webp",
      route: "/games/dotLine/",
    },
  ];

  return (
    <div className="bg-[#030711] text-white min-h-screen font-sans relative overflow-hidden">
      {/* Particle Effects */}
      <ParticlesBackground />

      {/* Navbar */}
      <nav className="flex justify-between items-center p-4 bg-black/50 backdrop-blur-md fixed w-full z-50 border-b border-green-500/20">
        <motion.div
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="text-2xl font-bold"
        >
          <span className="text-green-500 neon-text">B</span>
          <span className="neon-text-white">ame</span>
        </motion.div>

        <div className="hidden md:flex gap-8">
          {["Home", "About", "Tournament", "Blog", "Contact"].map((item) => (
            <motion.a
              key={item}
              href="#"
              className="relative group py-2"
              whileHover={{ y: -2 }}
            >
              <span className="text-white/70 group-hover:text-green-400 transition-colors">
                {item}
              </span>
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-green-500 group-hover:w-full transition-all duration-300" />
            </motion.a>
          ))}
        </div>

        <motion.button
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden relative z-50"
          whileTap={{ scale: 0.9 }}
        >
          {isOpen ? (
            <X size={28} className="text-green-500" />
          ) : (
            <Menu size={28} className="text-green-500" />
          )}
        </motion.button>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-16 left-0 w-full bg-black/95 backdrop-blur-lg p-6 flex flex-col items-center md:hidden z-40 border-b border-green-500/20"
          >
            {["Home", "About", "Tournament", "Blog", "Contact"].map((item) => (
              <motion.a
                key={item}
                href="#"
                className="py-3 px-6 w-full text-center hover:bg-green-500/10 rounded-lg transition-all duration-300"
                whileHover={{ x: 10 }}
              >
                {item}
              </motion.a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <header className="relative flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-black via-black/95 to-[#030711]">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.1 }}
          className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-green-500/20 via-transparent to-transparent"
        />
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-5xl md:text-7xl font-bold uppercase tracking-wider"
        >
          Live <span className="text-green-500 neon-text">Game</span>
        </motion.h1>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="text-6xl md:text-8xl font-extrabold text-green-500 mt-4 tracking-widest neon-text"
        >
          Streaming
        </motion.h2>
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="relative mt-12"
        >
          <div className="absolute -inset-4 bg-green-500/20 blur-xl rounded-full" />
          <Image
            src="/images/slider.webp"
            alt="Hero Character"
            width={1000}
            height={500}
            className="relative z-10"
          />
        </motion.div>
      </header>

      {/* Cards Section */}
      <section className="relative p-10 text-center z-10">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-4xl font-bold mb-12 neon-text-white"
        >
          Create & Manage Upcoming Game
        </motion.h2>

        <div className="grid md:grid-cols-4 gap-8">
          {games.map((game, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.2 }}
              whileHover={{
                scale: 1.05,
                boxShadow: "0 0 25px rgba(34, 197, 94, 0.2)",
              }}
              className="bg-black/50 backdrop-blur-sm p-6 rounded-2xl border border-green-500/20 hover:border-green-500/50 transition-all duration-300"
            >
              <div className="relative group overflow-hidden rounded-xl">
                <Image
                  src={game.image}
                  alt={game.title}
                  width={250}
                  height={250}
                  className="rounded-xl transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
              <h3 className="mt-6 text-2xl font-semibold neon-text">{game.title}</h3>
              <Link href={game.route}>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="mt-4 px-6 py-2 bg-green-500/10 border border-green-500/50 rounded-lg hover:bg-green-500/20 hover:border-green-500 transition-all duration-300"
                >
                  Play Now
                </motion.button>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Scroll to Top Button */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            onClick={() =>
              window.scrollTo({ top: 0, behavior: "smooth" })
            }
            className="fixed bottom-8 right-8 p-3 bg-green-500/10 border border-green-500/50 rounded-full hover:bg-green-500/20 hover:border-green-500 transition-all duration-300 z-50"
          >
            <ChevronUp size={24} className="text-green-500" />
          </motion.button>
        )}
      </AnimatePresence>

      <style jsx global>{`
        .neon-text {
          text-shadow: 0 0 10px rgba(34, 197, 94, 0.5),
            0 0 20px rgba(34, 197, 94, 0.3),
            0 0 30px rgba(34, 197, 94, 0.2);
        }

        .neon-text-white {
          text-shadow: 0 0 10px rgba(255, 255, 255, 0.5),
            0 0 20px rgba(255, 255, 255, 0.3),
            0 0 30px rgba(255, 255, 255, 0.2);
        }
      `}</style>
    </div>
  );
}