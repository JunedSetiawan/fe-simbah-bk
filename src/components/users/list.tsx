"use client";

import React from "react";
import { BaseRecord, CanAccess } from "@refinedev/core";
import {
  useTable,
  List,
  EditButton,
  ShowButton,
  DeleteButton,
} from "@refinedev/antd";
import { Table, Space, Form } from "antd";
import UnauthorizedPage from "@app/unauthorized";

interface Parent {
  id: string;
  userId: string;
  name: string;
}
interface Teacher {
  id: string;
  userId: string;
  name: string;
}

interface Student {
  id: string;
  userId: string;
  name: string;
}

interface Role {
  id: string;
  code: string;
  name: string;
  appId: string;
  createdAt: string;
  updatedAt: string;
}

interface UserRole {
  id: string;
  userId: string;
  roleId: string;
  createdAt: string;
  updatedAt: string;
  role: Role;
}

interface User {
  id: string;
  username: string;
  profileType: string;
  createdAt: string;
  updatedAt: string;
  student: Student | null;
  teacher: Teacher | null;
  parent: Parent | null;
  userRole: UserRole;
}

// interface ApiResponse {
//   message: string;
//   data: User[];
// }

const UserListContent = () => {
  const { tableProps, searchFormProps } = useTable<User>({
    syncWithLocation: true,
    meta: {
      fields: [
        "id",
        "username",
        "profileType",
        "createdAt",
        {
          userRole: [
            "id",
            "roleId",
            {
              role: ["id", "code", "name"],
            },
          ],
        },
        {
          teacher: ["id", "nip", "name", "workSince", "employeeStatus"],
        },
        {
          student: ["id", "name", "nisn", "nis"],
        },
      ],
    },
  });

  const dataSource = tableProps.dataSource || [];

  return (
    <>
      {/* No filter form here, but useTable (syncWithLocation) reads its search
          form on mount: connect it without rendering anything. */}
      <Form form={searchFormProps.form} component={false} />
      <List>
        <Table {...tableProps} rowKey="id">
          <Table.Column dataIndex="username" title="Username" />
          <Table.Column dataIndex="profileType" title="Profile Type" />
          <Table.Column
            dataIndex={["userRole", "role", "name"]}
            title="Role"
            render={(value) => value || "-"}
          />
          <Table.Column
            title="Teacher Info"
            render={(_, record: User) => {
              if (!record.teacher) return "-";
              return (
                <div>
                  <div>{record.teacher.name}</div>
                </div>
              );
            }}
          />
          <Table.Column
            title="Student Info"
            render={(_, record: User) => {
              if (!record.student) return "-";
              return (
                <div>
                  <div>{record.student.name}</div>
                </div>
              );
            }}
          />
          <Table.Column
            title="Parent Info"
            render={(_, record: User) => {
              if (!record.parent) return "-";
              return (
                <div>
                  <div>{record.parent.name}</div>
                </div>
              );
            }}
          />
          <Table.Column
            dataIndex="createdAt"
            title="Created At"
            render={(value) => new Date(value).toLocaleDateString()}
          />
          <Table.Column
            title="Actions"
            dataIndex="actions"
            render={(_, record: User) => (
              <Space>
                <EditButton hideText size="small" recordItemId={record.id} />
                <ShowButton hideText size="small" recordItemId={record.id} />
                <DeleteButton hideText size="small" recordItemId={record.id} />
              </Space>
            )}
          />
        </Table>
      </List>
    </>
  );
};

// Check access before mounting the page, so the form created by useForm /
// useTable is connected to its <Form> on the first render.
export const UserList = () => (
  <CanAccess resource="users" action="list" fallback={<UnauthorizedPage />}>
    <UserListContent />
  </CanAccess>
);
