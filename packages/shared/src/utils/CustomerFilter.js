function CustomerFilter(filterName, operation, expressType, filterValue) {
  this.filterName = filterName;
  this.operation = operation;
  this.expressType = expressType;
  this.filterValue = filterValue;
  // 设置默认连接符
  this.connection = this.SqlConnection.And;
}

CustomerFilter.prototype = {
  constructor: CustomerFilter,
  SqlOperation: {
    Like: "Like",
    Equal: "Equal",
    UnEqual: "UnEqual",
    In: "In",
    NotIn: "NotIn",
    BetweenAnd: "BetweenAnd",
    IsNull: "IsNull",
    IsNotNull: "IsNotNull",
    Contains: "Contains",
    LessEqual: "LessEqual",
  },
  SqlConnection: {
    And: "And",
    Or: "Or",
  },
  setChild: function (child) {
    this.child = child;
    return this;
  },
};

// const CustomerFilter = class {
//   constructor (filterName, operation, expressType, filterValue) {
//     this.filterName = filterName
//     this.operation = operation
//     this.expressType = expressType
//     this.filterValue = filterValue
//     // 设置默认连接符
//     this.connection = this.SqlConnection.And
//   }
//
//   SqlOperation () {
//     return {
//       Like: 'Like',
//       Equal: 'Equal',
//       UnEqual: 'UnEqual',
//       In: 'In',
//       NotIn: 'NotIn',
//       BetweenAnd: 'BetweenAnd',
//       IsNull: 'IsNull',
//       IsNotNull: 'IsNotNull',
//       Contains: 'Contains',
//       LessEqual: 'LessEqual'
//     }
//   }
//
//   SqlConnection () {
//     return {
//       And: 'And',
//       Or: 'Or'
//     }
//   }
//
//   setChild (child) {
//     this.child = child
//     return this
//   }
// }

export default CustomerFilter;
