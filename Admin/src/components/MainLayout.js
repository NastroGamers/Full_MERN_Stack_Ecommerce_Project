import React, { useState } from "react";
import { MenuFoldOutlined, MenuUnfoldOutlined } from "@ant-design/icons";
import {
  AiOutlineDashboard,
  AiOutlineShoppingCart,
  AiOutlineUser,
  AiOutlineBgColors,
  AiOutlineLogout,
  AiOutlineBarChart,
  AiOutlineDollarCircle,
} from "react-icons/ai";

import { RiCouponLine, RiRefund2Line } from "react-icons/ri";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Link } from "react-router-dom";
import { Outlet } from "react-router-dom";
import { ImBlog } from "react-icons/im";
import { IoIosNotifications } from "react-icons/io";
import {
  FaClipboardList,
  FaBloggerB,
  FaTruck,
  FaWarehouse,
  FaUserTie,
  FaBullhorn,
  FaChartLine,
} from "react-icons/fa";
import { MdInventory, MdLocalShipping } from "react-icons/md";
import { SiBrandfolder } from "react-icons/si";
import { BiCategoryAlt } from "react-icons/bi";
import { Layout, Menu, theme } from "antd";
import { useNavigate } from "react-router-dom";
const { Header, Sider, Content } = Layout;
const MainLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const {
    token: { colorBgContainer },
  } = theme.useToken();
  const navigate = useNavigate();
  return (
    <Layout /* onContextMenu={(e) => e.preventDefault()} */>
      <Sider trigger={null} collapsible collapsed={collapsed}>
        <div className="logo">
          <h2 className="text-white fs-5 text-center py-3 mb-0">
            <span className="sm-logo">CC</span>
            <span className="lg-logo">Cart Corner</span>
          </h2>
        </div>
        <Menu
          theme="dark"
          mode="inline"
          defaultSelectedKeys={[""]}
          onClick={({ key }) => {
            if (key === "signout") {
              localStorage.clear();
              window.location.reload();
            } else {
              navigate(key);
            }
          }}
          items={[
            {
              key: "",
              icon: <AiOutlineDashboard className="fs-4" />,
              label: "Dashboard",
            },
            {
              key: "customers",
              icon: <AiOutlineUser className="fs-4" />,
              label: "Customers",
            },
            {
              key: "Catalog",
              icon: <AiOutlineShoppingCart className="fs-4" />,
              label: "Catalog",
              children: [
                {
                  key: "product",
                  icon: <AiOutlineShoppingCart className="fs-4" />,
                  label: "Add Product",
                },
                {
                  key: "list-product",
                  icon: <AiOutlineShoppingCart className="fs-4" />,
                  label: "Product List",
                },
                {
                  key: "brand",
                  icon: <SiBrandfolder className="fs-4" />,
                  label: "Brand",
                },
                {
                  key: "list-brand",
                  icon: <SiBrandfolder className="fs-4" />,
                  label: "Brand List ",
                },
                {
                  key: "category",
                  icon: <BiCategoryAlt className="fs-4" />,
                  label: "Category",
                },
                {
                  key: "list-category",
                  icon: <BiCategoryAlt className="fs-4" />,
                  label: "Category List",
                },
                {
                  key: "color",
                  icon: <AiOutlineBgColors className="fs-4" />,
                  label: "Color",
                },
                {
                  key: "list-color",
                  icon: <AiOutlineBgColors className="fs-4" />,
                  label: "Color List",
                },
              ],
            },
            {
              key: "orders",
              icon: <FaClipboardList className="fs-4" />,
              label: "Order Management",
              children: [
                {
                  key: "orders",
                  icon: <FaClipboardList className="fs-4" />,
                  label: "All Orders",
                },
                {
                  key: "order-assignment",
                  icon: <MdLocalShipping className="fs-4" />,
                  label: "Order Assignment",
                },
              ],
            },
            {
              key: "inventory",
              icon: <MdInventory className="fs-4" />,
              label: "Inventory",
              children: [
                {
                  key: "inventory-overview",
                  icon: <MdInventory className="fs-4" />,
                  label: "Overview",
                },
                {
                  key: "low-stock",
                  icon: <MdInventory className="fs-4" />,
                  label: "Low Stock Alerts",
                },
                {
                  key: "stock-management",
                  icon: <FaWarehouse className="fs-4" />,
                  label: "Stock Management",
                },
              ],
            },
            {
              key: "vendors",
              icon: <FaUserTie className="fs-4" />,
              label: "Vendor Management",
              children: [
                {
                  key: "vendor-list",
                  icon: <FaUserTie className="fs-4" />,
                  label: "All Vendors",
                },
                {
                  key: "add-vendor",
                  icon: <FaUserTie className="fs-4" />,
                  label: "Add Vendor",
                },
              ],
            },
            {
              key: "delivery",
              icon: <FaTruck className="fs-4" />,
              label: "Delivery Management",
              children: [
                {
                  key: "delivery-agents",
                  icon: <FaTruck className="fs-4" />,
                  label: "Delivery Agents",
                },
                {
                  key: "add-delivery-agent",
                  icon: <FaTruck className="fs-4" />,
                  label: "Add Agent",
                },
                {
                  key: "agent-performance",
                  icon: <FaChartLine className="fs-4" />,
                  label: "Performance",
                },
              ],
            },
            {
              key: "promotions",
              icon: <FaBullhorn className="fs-4" />,
              label: "Promotions",
              children: [
                {
                  key: "coupon",
                  icon: <RiCouponLine className="fs-4" />,
                  label: "Add Coupon",
                },
                {
                  key: "coupon-list",
                  icon: <RiCouponLine className="fs-4" />,
                  label: "Coupon List",
                },
                {
                  key: "banner-list",
                  icon: <FaBullhorn className="fs-4" />,
                  label: "Banners",
                },
                {
                  key: "flash-sale-list",
                  icon: <FaBullhorn className="fs-4" />,
                  label: "Flash Sales",
                },
              ],
            },
            {
              key: "payments",
              icon: <AiOutlineDollarCircle className="fs-4" />,
              label: "Payments & Refunds",
              children: [
                {
                  key: "payment-overview",
                  icon: <AiOutlineDollarCircle className="fs-4" />,
                  label: "Payment Overview",
                },
                {
                  key: "refund-list",
                  icon: <RiRefund2Line className="fs-4" />,
                  label: "Refund Requests",
                },
              ],
            },
            {
              key: "analytics",
              icon: <AiOutlineBarChart className="fs-4" />,
              label: "Reports & Analytics",
              children: [
                {
                  key: "sales-report",
                  icon: <AiOutlineBarChart className="fs-4" />,
                  label: "Sales Report",
                },
                {
                  key: "user-analytics",
                  icon: <AiOutlineBarChart className="fs-4" />,
                  label: "User Analytics",
                },
                {
                  key: "delivery-analytics",
                  icon: <AiOutlineBarChart className="fs-4" />,
                  label: "Delivery Analytics",
                },
              ],
            },
            {
              key: "blogs",
              icon: <FaBloggerB className="fs-4" />,
              label: "Blogs",
              children: [
                {
                  key: "blog",
                  icon: <ImBlog className="fs-4" />,
                  label: "Add Blog",
                },
                {
                  key: "blog-list",
                  icon: <FaBloggerB className="fs-4" />,
                  label: "Blog List",
                },
                {
                  key: "blog-category",
                  icon: <ImBlog className="fs-4" />,
                  label: "Add Blog Category",
                },
                {
                  key: "blog-category-list",
                  icon: <FaBloggerB className="fs-4" />,
                  label: "Blog Category List",
                },
              ],
            },
            {
              key: "enquiries",
              icon: <FaClipboardList className="fs-4" />,
              label: "Enquiries",
            },
            {
              key: "signout",
              icon: <AiOutlineLogout className="fs-4" />,
              label: "Sign Out",
            },
          ]}
        />
      </Sider>
      <Layout className="site-layout">
        <Header
          className="d-flex justify-content-between ps-1 pe-5"
          style={{
            padding: 0,
            background: colorBgContainer,
          }}
        >
          {React.createElement(
            collapsed ? MenuUnfoldOutlined : MenuFoldOutlined,
            {
              className: "trigger",
              onClick: () => setCollapsed(!collapsed),
            }
          )}
          <div className="d-flex gap-4 align-items-center">
            <div className="d-flex gap-3 align-items-center dropdown">
              <div>
                <img
                  width={32}
                  height={32}
                  src="https://stroyka-admin.html.themeforest.scompiler.ru/variants/ltr/images/customers/customer-4-64x64.jpg"
                  alt=""
                />
              </div>
              <div
                role="button"
                id="dropdownMenuLink"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                <h5 className="mb-0">Dev</h5>
                <p className="mb-0">devjariwala8444@gmail.com</p>
              </div>
              <div className="dropdown-menu" aria-labelledby="dropdownMenuLink">
                <li>
                  <Link
                    className="dropdown-item py-1 mb-1"
                    style={{ height: "auto", lineHeight: "20px" }}
                    to="/"
                  >
                    View Profile
                  </Link>
                </li>
                <li>
                  <Link
                    className="dropdown-item py-1 mb-1"
                    style={{ height: "auto", lineHeight: "20px" }}
                    to="/"
                  >
                    Signout
                  </Link>
                </li>
              </div>
            </div>
          </div>
        </Header>
        <Content
          style={{
            margin: "24px 16px",
            padding: 24,
            minHeight: 280,
            background: colorBgContainer,
          }}
        >
          <ToastContainer
            position="top-right"
            autoClose={250}
            hideProgressBar={false}
            newestOnTop={true}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            theme="light"
          />
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};
export default MainLayout;
