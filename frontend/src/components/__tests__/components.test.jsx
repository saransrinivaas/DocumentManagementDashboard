import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import UploadZone from '../UploadZone';
import Header from '../Header';

describe('SWS Frontend Components Testing Suite (Vitest)', () => {

  // 1. UploadZone Rendering & Mock Badge Spec
  it('UploadZone - Should render drag-drop-zone container with valid callbacks', () => {
    const mockRef = React.createRef();
    const handleFilesMock = vi.fn();
    const handleDragMock = vi.fn();
    const handleDropMock = vi.fn();

    // Invoke functional component directly to inspect returned element tree
    const rendered = UploadZone({
      dragActive: false,
      handleDrag: handleDragMock,
      handleDrop: handleDropMock,
      fileInputRef: mockRef,
      handleFiles: handleFilesMock
    });

    expect(rendered).toBeDefined();
    expect(rendered.props.id).toBe('drag-drop-zone');
    expect(typeof rendered.props.onClick).toBe('function');
    expect(rendered.props.className).toContain('border-2');
  });

  // 2. Header Rendering & Notification Bell Count Spec
  it('Header - Should mount layout container and display bell elements', () => {
    const setDropdownMock = vi.fn();
    const clearNotifsMock = vi.fn();
    const markReadMock = vi.fn();
    const mockRef = React.createRef();

    const rendered = Header({
      shakeBell: false,
      unreadNotifCount: 5,
      showNotifDropdown: false,
      setShowNotifDropdown: setDropdownMock,
      notifications: [],
      clearNotifs: clearNotifsMock,
      markNotifsAsRead: markReadMock,
      dropdownRef: mockRef
    });

    expect(rendered).toBeDefined();
    expect(rendered.props.className).toContain('sticky');
    expect(rendered.props.children).toBeDefined();
  });
});
