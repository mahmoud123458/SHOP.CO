"use client";

import * as React from "react";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Toolbar from "@mui/material/Toolbar";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import Menu from "@mui/material/Menu";
import MenuIcon from "@mui/icons-material/Menu";
import Container from "@mui/material/Container";
import AccountCircleOutlinedIcon from "@mui/icons-material/AccountCircleOutlined";
import Button from "@mui/material/Button";
import Tooltip from "@mui/material/Tooltip";
import MenuItem from "@mui/material/MenuItem";
import SearchIcon from "@mui/icons-material/Search";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import { styled } from "@mui/material/styles";
import { Avatar, InputBase } from "@mui/material";
import { X } from "lucide-react";
import useCart from "@/Hooks/useCart";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthToken, useStoredUserProfile } from "@/lib/auth";

const pages = ["Shop", "On Sale", "New Arrivals", "Brands"];

const Search = styled("form")(({ theme }) => ({
  position: "relative",
  borderRadius: 25,
  backgroundColor: "#f0f0f0",
  width: "100%",

  [theme.breakpoints.up("md")]: {
    maxWidth: "560px",
  },
}));

const SearchIconWrapper = styled("div")(({ theme }) => ({
  padding: theme.spacing(0, 2),
  height: "100%",
  position: "absolute",
  pointerEvents: "none",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  color: "#666",
}));

const StyledInputBase = styled(InputBase)(({ theme }) => ({
  color: "#000",
  width: "100%",

  "& .MuiInputBase-input": {
    padding: theme.spacing(1.2, 1, 1.2, 0),
    paddingLeft: `calc(1em + ${theme.spacing(4)})`,

    [theme.breakpoints.up("md")]: {
      width: "100%",
    },
  },
}));

function Navbar() {
  const router = useRouter();
  const isAuthenticated = Boolean(useAuthToken());
  const userProfile = useStoredUserProfile();
  const [anchorElNav, setAnchorElNav] = React.useState<null | HTMLElement>(
    null,
  );
  const [anchorElProfile, setAnchorElProfile] =
    React.useState<null | HTMLElement>(null);

  const [searchOpen, setSearchOpen] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState("");

  const handleOpenNavMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorElNav(event.currentTarget);
  };

  const handleCloseNavMenu = () => {
    setAnchorElNav(null);
  };
  const handleProfileClick = (event: React.MouseEvent<HTMLElement>) => {
    if (isAuthenticated) {
      router.push("/profile");
      return;
    }

    setAnchorElProfile(event.currentTarget);
  };
  const handleCloseProfileMenu = () => {
    setAnchorElProfile(null);
  };
  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = searchTerm.trim();

    if (query) {
      router.push(`/search?keyword=${encodeURIComponent(query)}`);
      setSearchOpen(false);
    }
  };
  const [bannerOpen, setBannerOpen] = React.useState(true);
  const { cartCount } = useCart();

  return (
    <AppBar
      position="static"
      sx={{
        backgroundColor: "white",
        color: "black",
        boxShadow: "none",
      }}
    >
      {bannerOpen && !isAuthenticated && (
        <div className="relative flex items-center justify-center bg-black px-10 py-2.5 text-center text-xs leading-5 text-white sm:text-sm">
          <p className="max-w-full pr-2">
            Sign up and get 20% off to your first order.{" "}
            <Link href="/register" className="underline font-medium">
              Sign Up Now
            </Link>
          </p>
          <button
            onClick={() => setBannerOpen(false)}
            className="absolute right-4 text-white/80 hover:text-white"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
      <Container maxWidth="xl">
        <Toolbar
          disableGutters
          sx={{
            minHeight: {
              xs: 70,
              md: 80,
            },

            gap: {
              xs: 0.5,
              md: 2,
            },
          }}
        >
          

          <IconButton
            onClick={handleOpenNavMenu}
            sx={{
              display: {
                xs: "flex",
                md: "none",
              },
              color: "black",
            }}
          >
            <MenuIcon />
          </IconButton>

          <Menu
            id="menu-appbar"
            anchorEl={anchorElNav}
            anchorOrigin={{
              vertical: "bottom",
              horizontal: "left",
            }}
            transformOrigin={{
              vertical: "top",
              horizontal: "left",
            }}
            open={Boolean(anchorElNav)}
            onClose={handleCloseNavMenu}
          >
            {pages.map((page) => (
              <MenuItem key={page} onClick={handleCloseNavMenu}>
                <Typography
                  component={"a"}
                  href={"/" + page.toLowerCase().replace(/\s+/g, "")}
                  sx={{
                    color: "black",
                    display: "flex",
                    alignItems: "center",
                    minHeight: 44,
                  }}
                >
                  {page}
                </Typography>
              </MenuItem>
            ))}
          </Menu>

          

          <Typography
            component="a"
            href="/"
            sx={{
              fontFamily: "cairo",
              fontWeight: 900,
              letterSpacing: "-1px",
              color: "black",
              textDecoration: "none",

              fontSize: {
                xs: "24px",
                sm: "28px",
                md: "32px",
              },

              whiteSpace: "nowrap",
            }}
          >
            SHOP.CO
          </Typography>

          

          <Box
            sx={{
              display: {
                xs: "none",
                md: "flex",
              },

              alignItems: "center",
              gap: 1,

              flexGrow: 1,
            }}
          >
            {pages.map((page) => (
              <Button
                key={page}
                href={"/" + page.toLowerCase().replace(/\s+/g, "")}
                sx={{
                  color: "black",
                  textTransform: "none",
                  fontSize: "15px",

                  "&:hover": {
                    backgroundColor: "#f5f5f5",
                  },
                }}
              >
                {page}
              </Button>
            ))}
          </Box>

          

          <Box
            sx={{
              display: {
                xs: "none",
                md: "block",
              },
              flex: "1 1 240px",
              minWidth: 0,
            }}
          >
            <Search onSubmit={handleSearchSubmit}>
              <SearchIconWrapper>
                <SearchIcon />
              </SearchIconWrapper>

              <StyledInputBase
                name="keyword"
                type="search"
                placeholder="Search for products..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                inputProps={{
                  "aria-label": "search",
                }}
              />
            </Search>
          </Box>

          

          <IconButton
            onClick={() => setSearchOpen(!searchOpen)}
            aria-label={searchOpen ? "Close search" : "Open search"}
            aria-expanded={searchOpen}
            sx={{
              display: {
                xs: "flex",
                md: "none",
              },
              color: "black",
              minWidth: 44,
              minHeight: 44,
              ml: "auto",
            }}
          >
            <SearchIcon />
          </IconButton>

          

          <Link href={isAuthenticated ? "/cart" : "/login"}>
            <IconButton
              aria-label={isAuthenticated ? "Shopping cart" : "Log in to view your cart"}
              sx={{
                color: "black",
                position: "relative",
                minWidth: 44,
                minHeight: 44,
              }}
            >
              <ShoppingCartOutlinedIcon />

              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-medium text-white">
                  {cartCount}
                </span>
              )}
            </IconButton>
          </Link>

          

          <Tooltip title="Profile">
            <IconButton
              onClick={handleProfileClick}
              aria-label="Profile"
              sx={{
                p: 0.5,
              }}
            >
              {isAuthenticated && userProfile?.photo ? (
                <Avatar
                  src={userProfile.photo}
                  alt={userProfile.name || "Profile"}
                  sx={{ width: { xs: 32, md: 38 }, height: { xs: 32, md: 38 } }}
                />
              ) : (
                <AccountCircleOutlinedIcon
                  sx={{
                    width: { xs: 32, md: 38 },
                    height: { xs: 32, md: 38 },
                    color: "black",
                  }}
                />
              )}
            </IconButton>
          </Tooltip>
          <Menu
            anchorEl={anchorElProfile}
            open={Boolean(anchorElProfile)}
            onClose={handleCloseProfileMenu}
            anchorOrigin={{
              vertical: "bottom",
              horizontal: "right",
            }}
            transformOrigin={{
              vertical: "top",
              horizontal: "right",
            }}
          >
            <MenuItem
              onClick={() => {
                handleCloseProfileMenu();
                router.push("/login");
              }}
            >
              Login
            </MenuItem>
            <MenuItem
              onClick={() => {
                handleCloseProfileMenu();
                router.push("/register");
              }}
            >
              Register
            </MenuItem>
          </Menu>
        </Toolbar>

        

        {searchOpen && (
          <Box
            sx={{
              display: {
                xs: "block",
                md: "none",
              },

              pb: 2,
            }}
          >
            <Search onSubmit={handleSearchSubmit}>
              <SearchIconWrapper>
                <SearchIcon />
              </SearchIconWrapper>

              <StyledInputBase
                autoFocus
                name="keyword"
                type="search"
                placeholder="Search for products..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                inputProps={{
                  "aria-label": "search",
                }}
              />
            </Search>
          </Box>
        )}
      </Container>
    </AppBar>
  );
}

export default Navbar;
